# Context Menus

SysCradle provides two primary right-click context menus to enhance terminal productivity: the **Terminal Canvas Menu** and the **Tab Menu**.

## 1. Terminal Canvas Menu

Right-clicking anywhere inside the active terminal area opens the Terminal Context Menu. Its options change dynamically based on whether you have text selected.

### Standard Options
*   **Paste**: Inserts the current clipboard contents into the terminal session.
*   **Insert File Path**: Opens a native OS file picker. The selected file's absolute path is inserted into the terminal. Spaces in paths are automatically escaped with backslashes (e.g., `/home/user/my\ file.txt`).
*   **Insert Folder Path**: Opens a native OS directory picker. The selected folder's absolute path is inserted into the terminal, also with automatic space escaping.

### Selection-Specific Options
These appear only when you have highlighted text within the terminal:
*   **Explain '<selection>'**: 
    *   Attempts to find a local manual entry for the selected command via `man`.
    *   If a manual page is found, it pops up a formatted `ManModal` overlay.
    *   If no manual entry exists, it automatically falls back to a Google Search in your default web browser.
*   **Search Google**: Opens your default browser with a search query for the selected text.
*   **Search Arch Wiki**: Opens the Arch Linux Wiki search page for the selected text.

---

## 2. Tab Menu

Right-clicking a tab in the top navigation bar opens the Tab Context Menu.

*   **Rename**: Triggers an inline input field to customize the tab's display name.
*   **Lock Terminal / Unlock Terminal**: 
    *   Toggles the **Read-Only** state of the terminal session.
    *   When locked, a lock icon (🔒) appears next to the tab name, and the terminal's background/canvas opacity is slightly reduced.
    *   Standard keyboard input (`stdin`) is disabled for locked terminals to prevent accidental command execution.
*   **Close**: Prompts to close the terminal session.

