package main

import (
	"bytes"
	"context"
	"fmt"
	"os"
	"os/exec"
	"sync"
	"syscall"
	"time"
	"unsafe"

	"github.com/creack/pty"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

type TerminalSession struct {
	ID         string
	PTY        *os.File
	Cmd        *exec.Cmd
	Cancel     context.CancelFunc
	ActiveName string
	ActiveState string // "idle" or "running"
	ShellPID   int     // PID of the initial shell process
}

type PTYManager struct {
	ctx      context.Context
	sessions map[string]*TerminalSession
	mu       sync.RWMutex
}

func NewPTYManager() *PTYManager {
	return &PTYManager{
		sessions: make(map[string]*TerminalSession),
	}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (m *PTYManager) startup(ctx context.Context) {
	m.ctx = ctx
	go m.pollProcessNames()
}

// buildCustomPS1 returns a PS1 string with ANSI-colored segments:
//   - Green user@host
//   - Blue working directory
//   - Faded duration badge from PROMPT_COMMAND
func buildCustomPS1() string {
	// Colors (ANSI escapes wrapped in \[ \] for bash non-printing chars)
	green := `\[\e[1;32m\]`
	blue := `\[\e[1;34m\]`
	faded := `\[\e[0;90m\]`
	reset := `\[\e[0m\]`

	// Duration badge: show [Xs] if _SC_DURATION is set by PROMPT_COMMAND
	durationBadge := `$(if [ -n "$_SC_DURATION" ] && [ "$_SC_DURATION" != "0" ]; then echo "` + faded + `[${_SC_DURATION}s] ` + reset + `"; fi)`

	return durationBadge + green + `\u@\h ` + blue + `\w` + reset + ` $ `
}

// buildPromptCommand returns bash code that tracks command duration.
// It uses the DEBUG trap to record the start time and PROMPT_COMMAND to calculate the elapsed time.
func buildPromptCommand() string {
	return `_SC_CMD_START=0; _SC_DURATION=""; ` +
		`trap '[ "$_SC_CMD_START" = "0" ] && _SC_CMD_START=$SECONDS' DEBUG; ` +
		`PROMPT_COMMAND='if [ "$_SC_CMD_START" != "0" ]; then _SC_DURATION=$(( SECONDS - _SC_CMD_START )); _SC_CMD_START=0; else _SC_DURATION=""; fi'`
}

func (m *PTYManager) CreateSession(id string, cols int, rows int) error {
	c := exec.Command("bash", "--norc", "--noprofile")

	// Build custom environment: inherit parent env + our overrides
	env := os.Environ()
	env = append(env, "PS1="+buildCustomPS1())
	env = append(env, "TERM=xterm-256color")
	c.Env = env

	sz := &pty.Winsize{
		Rows: uint16(rows),
		Cols: uint16(cols),
	}
	ptmx, err := pty.StartWithSize(c, sz)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithCancel(context.Background())

	session := &TerminalSession{
		ID:       id,
		PTY:      ptmx,
		Cmd:      c,
		Cancel:   cancel,
		ShellPID: c.Process.Pid,
		ActiveState: "idle",
	}

	m.mu.Lock()
	m.sessions[id] = session
	m.mu.Unlock()

	// Inject PROMPT_COMMAND setup for duration tracking
	// We send this after the shell starts so it runs in the interactive context
	go func() {
		// Small delay to let bash initialize
		time.Sleep(100 * time.Millisecond)
		initCmd := buildPromptCommand() + "\r"
		ptmx.Write([]byte(initCmd))
		// Send a clear so the init command doesn't show as ugly output
		time.Sleep(50 * time.Millisecond)
		ptmx.Write([]byte("clear\r"))
	}()

	// Read and chunk output
	go func() {
		buf := make([]byte, 8192)
		var chunkBuffer []byte
		var chunkMu sync.Mutex

		// Flusher goroutine
		go func() {
			ticker := time.NewTicker(15 * time.Millisecond)
			defer ticker.Stop()
			for {
				select {
				case <-ctx.Done():
					return
				case <-ticker.C:
					chunkMu.Lock()
					if len(chunkBuffer) > 0 {
						if m.ctx != nil {
							runtime.EventsEmit(m.ctx, "pty-data-"+id, string(chunkBuffer))
						}
						chunkBuffer = nil
					}
					chunkMu.Unlock()
				}
			}
		}()

		// Reader loop
		for {
			n, err := ptmx.Read(buf)
			if err != nil {
				// Process died or PTY closed
				m.CloseSession(id)
				break
			}
			chunkMu.Lock()
			chunkBuffer = append(chunkBuffer, buf[:n]...)
			chunkMu.Unlock()
		}
	}()

	return nil
}

func (m *PTYManager) CloseSession(id string) {
	m.mu.Lock()
	session, ok := m.sessions[id]
	if ok {
		delete(m.sessions, id)
	}
	m.mu.Unlock()

	if ok {
		session.Cancel()
		session.PTY.Close()
		session.Cmd.Process.Kill()
	}
}

func (m *PTYManager) WriteToSession(id string, data string) {
	m.mu.RLock()
	session, ok := m.sessions[id]
	m.mu.RUnlock()

	if ok && session.PTY != nil {
		session.PTY.Write([]byte(data))
	}
}

func (m *PTYManager) ResizeSession(id string, cols int, rows int) {
	m.mu.RLock()
	session, ok := m.sessions[id]
	m.mu.RUnlock()

	if ok && session.PTY != nil {
		pty.Setsize(session.PTY, &pty.Winsize{
			Rows: uint16(rows),
			Cols: uint16(cols),
		})
	}
}


// Background poller for active foreground processes
func (m *PTYManager) pollProcessNames() {
	ticker := time.NewTicker(1 * time.Second)
	defer ticker.Stop()

	for {
		<-ticker.C
		if m.ctx == nil {
			continue
		}

		m.mu.RLock()
		// We copy the pointers so we don't hold the lock while making syscalls
		sessionsCopy := make([]*TerminalSession, 0, len(m.sessions))
		for _, s := range m.sessions {
			sessionsCopy = append(sessionsCopy, s)
		}
		m.mu.RUnlock()

		for _, s := range sessionsCopy {
			if s.PTY == nil {
				continue
			}
			var pgrp int32
			_, _, err := syscall.Syscall(syscall.SYS_IOCTL, s.PTY.Fd(), syscall.TIOCGPGRP, uintptr(unsafe.Pointer(&pgrp)))
			if err == 0 {
				commPath := fmt.Sprintf("/proc/%d/comm", pgrp)
				comm, readErr := os.ReadFile(commPath)
				if readErr == nil {
					commStr := string(bytes.TrimSpace(comm))

					// Determine state: if foreground PID matches the shell PID, it's idle
					state := "running"
					if int(pgrp) == s.ShellPID {
						state = "idle"
					}

					nameChanged := commStr != s.ActiveName
					stateChanged := state != s.ActiveState

					if nameChanged || stateChanged {
						s.ActiveName = commStr
						s.ActiveState = state
						runtime.EventsEmit(m.ctx, "pty-name-update", map[string]string{
							"id":    s.ID,
							"name":  commStr,
							"state": state,
						})
					}
				}
			}
		}
	}
}
