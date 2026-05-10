# SysCradle Architecture

SysCradle is built using the **Wails v2** framework, combining a high-performance Go backend with a modern React + TypeScript frontend. It is designed to be a customizable, themeable terminal emulator with a responsive, multi-tabbed UI.

## High-Level Overview

1. **Go Backend (`pty.go` & `app.go`)**: Manages system interactions, configuration, and the multi-session pseudo-terminal (PTY) lifecycle.
2. **React/TypeScript Frontend (`frontend/src/`)**: Handles the user interface, tab orchestration, terminal rendering (via `xterm.js`), and dynamic theming.
3. **Wails IPC**: Facilitates bidirectional communication using generated bindings and a high-frequency event system.

---

## The Go Backend

The backend is organized into modular components to handle PTY management and application settings.

### Multi-Session PTY Management (`pty.go`)
The core terminal functionality has been refactored into a dedicated `PTYManager` to support multiple concurrent sessions.
- **`PTYManager`**: A thread-safe manager that tracks active `TerminalSession` instances in a map. It exposes methods to the frontend for creating, resizing, writing to, and closing specific sessions.
- **`TerminalSession`**: Encapsulates the lifecycle of a single PTY (via `creack/pty`) and its associated shell process (typically `bash`).
- **Isolated IPC Buffering**: Each session maintains its own chunked output buffer. A flusher goroutine for each session emits data on a precise 15ms ticker using session-specific event names (e.g., `pty-data-tab-1`).
- **Auto-Naming (Process Polling)**: A background goroutine polls the active foreground process group (`TIOCGPGRP`) of each PTY every second. It detects when a user runs applications like `nano` or `gemini` and emits `pty-name-update` events to synchronize tab titles in the UI.

### Configuration and Theming (`app.go`)
SysCradle stores user configuration and themes locally in `~/.config/syscradle`.
- **JSON Serialization**: Settings (fonts, scrollback, effects) and color palettes are serialized to JSON.
- **Dynamic Loading**: The backend handles live loading and saving of themes, allowing the UI to react instantly to configuration changes.

---

## The React + TypeScript Frontend

The frontend is a single-page React application that manages a persistent multi-tab environment.

### Tab Orchestration (`App.tsx` & `TopBar.tsx`)
- **State Management**: `App.tsx` maintains the list of active tabs and the currently focused `activeTabId`.
- **Session Persistence**: To ensure background tasks (like `make dev`) continue running without interruption, SysCradle keeps all terminal instances alive in the DOM. Inactive tabs are hidden using `visibility: hidden` and absolute positioning rather than being unmounted.
- **Interactive TopBar**: The `TopBar` renders tabs with support for:
  - **Auto-Naming**: Titles update dynamically based on the running process unless a custom name is set.
  - **Manual Renaming**: Double-clicking a tab allows the user to set a persistent custom name.
  - **Safety Closures**: A custom `ConfirmModal` prevents accidental closure of active terminal sessions.

### Terminal Emulator (`Terminal.tsx`)
- **`xterm.js` Engine**: Each tab renders an independent `xterm.js` instance.
- **Addons**: Functionality is extended via `addon-fit`, `addon-search`, `addon-web-links`, `addon-ligatures`, and `addon-image`.
- **Data Flow**: `TerminalCanvas` takes a `sessionId` prop and subscribes to `pty-data-${sessionId}` events. User input is routed to the backend via `WriteToSession(sessionId, data)`.
- **Visibility Handling**: When a tab becomes active, it triggers a forced `fit()` calculation to ensure the canvas adapts to the current window dimensions.

---

## Communication (Wails IPC)

SysCradle relies on Wails' generated Go bindings and event system for all frontend-backend communication:
- **Bindings**: Methods from both `App` and `PTYManager` are bound in `main.go` and exposed as asynchronous TypeScript functions.
- **Events**: High-frequency data (stdout) and state updates (process naming) are pushed to the frontend via `runtime.EventsEmit`. The frontend uses `EventsOn` to subscribe to these streams using session-specific IDs to prevent cross-talk between tabs.
