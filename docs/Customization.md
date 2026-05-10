# SysCradle Customization Guide

SysCradle provides a robust theme engine and effects system, allowing you to tailor your terminal experience from retro CRT aesthetics to modern sleek designs.

## Accessing Settings

Click the **Settings (gear icon)** in the top bar to open the floating settings panel. This panel is draggable, allowing you to view your terminal while making real-time adjustments.

## 1. Themes

SysCradle supports persistent theme management:
- **Built-in Presets**: Choose from popular themes like *Dracula*, *Nord*, and *Catppuccin*.
- **Custom Themes**: Save your current configuration as a new theme.
- **Import/Export**:
    - **Export**: Copy your current theme configuration as a JSON string to your clipboard.
    - **Import**: Paste a theme JSON string to apply it instantly.
- **File Storage**: Themes are stored as individual `.json` files in `~/.config/syscradle/themes/`, making them easy to share or edit manually.

## 2. Colors

Customize every aspect of the terminal's palette:
- **Core Colors**: Background, Foreground (Text), Cursor, and Selection colors.
- **ANSI Palette**: Full control over the standard 16-color ANSI palette (8 normal, 8 bright).
- **UI Chrome**: Customize the application interface, including the Top Bar, Accent colors, Borders, and Links.

## 3. Typography

- **Font Family**: Select from curated monospace fonts or load a custom one.
- **Custom Fonts**:
    - **Google Fonts**: Paste a Google Fonts CSS URL or a "Share" link.
    - **Local Files**: Click **Browse...** to select a `.ttf`, `.otf`, `.woff`, or `.woff2` file directly from your system.
- **Font Size**: Real-time slider to adjust text scaling. The terminal automatically refits to fill the window.

## 4. Terminal Effects (CRT System)

SysCradle includes a GPU-accelerated CSS effects system to emulate vintage hardware:
- **Scanlines**: Adds horizontal lines with adjustable intensity.
- **Flicker**: Simulates the subtle refresh flicker of old monitors.
- **Glow**: Adds a soft bloom effect around text, using your theme's accent color.
- **Noise**: Adds a granular film grain/static effect.

## 5. Behavior

- **Scrollback**: Configure how many lines of history the terminal keeps in memory.

---

*Tip: Changes are saved automatically to your primary configuration, ensuring your workspace looks exactly how you left it upon restart.*
