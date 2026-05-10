# SysCradle

This app will slowly be built into a "Terminal for non-tech people" type of app, but currently it's just a simple highly-customizable terminal app lol.

SysCradle is built with Go (Wails) and React, focusing on a premium user experience and retro-modern aesthetics.

## Current Features (v0.2)

- **Floating Settings Panel**: A draggable, non-blocking interface to tweak your terminal in real-time.
- **Advanced Theme Engine**:
    - Build your own themes from scratch.
    - Persistent storage (themes saved as JSON files).
    - Import/Export themes via clipboard.
    - Comes with presets like Dracula, Nord, and Catppuccin.
- **Deep Color Customization**: 
    - Full control over the terminal background, foreground, and cursor.
    - Customizable 16-color ANSI palette.
    - UI Chrome styling (top bar, borders, accent colors).
- **CRT & Terminal Effects**: 
    - GPU-accelerated CSS effects: Scanlines, Flicker, Glow, and Noise.
    - All effects are strictly contained within the terminal viewport.
- **Typography**:
    - Support for any monospace font.
    - Load fonts from Google Fonts URLs or direct web links.
    - **Local Font Loading**: Select `.ttf` or `.woff2` files from your computer and use them instantly.
- **Modern Terminal Features**: 
    - Search (Ctrl+F), Web links, Ligatures, and Image support.
    - Automatic resizing and refitting.

## Development

If you want to tinker with the code:

1. Install [Wails](https://wails.io/docs/gettingstarted/installation).
2. Run `make dev` in the project root.
3. To build a production binary, run `wails build`.

## Credits

Created by [Artfacility](https://artfacility.xyz/).
Licensed under MLP 2.0.
