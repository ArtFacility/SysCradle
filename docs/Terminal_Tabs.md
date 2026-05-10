# Terminal Tabs System

SysCradle features a robust multi-tab terminal system that allows for concurrent terminal sessions with persistent background execution and intelligent auto-naming.

## Usage

### Managing Tabs
- **New Tab**: Click the `+` button in the top bar to spawn a new `bash` session.
- **Switching Tabs**: Click any tab in the top bar to switch focus.
- **Closing Tabs**: Click the `x` on a tab. A confirmation modal will appear to prevent accidental closure of active processes.
- **Renaming Tabs**: Double-click any tab to enter rename mode. Type your custom name and press `Enter` to save, or `Esc` to cancel.

## Technical Architecture

### Backend: `PTYManager` (`pty.go`)
The backend logic was refactored from a single-session model into a multi-session manager.
- **Session Lifecycle**: Each tab corresponds to a `TerminalSession` struct in Go, which manages its own PTY, shell process, and context.
- **Isolated Streams**: To prevent "cross-talk," terminal output is emitted on session-specific event channels (e.g., `pty-data-tab-1`).
- **Auto-Naming Engine**: A background goroutine polls the `TIOCGPGRP` (foreground process group) of each active PTY. It resolves the process name via `/proc/[pid]/comm` and emits a `pty-name-update` event when the command changes (e.g., from `bash` to `nano`).

### Frontend: Tab Orchestration
- **Persistence**: SysCradle keeps all terminal instances mounted in the DOM. Inactive terminals are hidden using `visibility: hidden` and `zIndex: -1`. This ensures that processes like `top`, `make dev`, or long-running scripts continue to render and receive data even when their tab isn't focused.
- **Refit Logic**: When switching tabs, the newly active terminal triggers a FitAddon calculation to ensure it correctly fills the available space, accounting for any window resize that occurred while it was hidden.

## Configuration
Tabs currently use the global terminal settings (font, colors, scrollback). In future updates, per-tab profiles may be introduced.
