# SysCradle

This app will slowly be built into a "Terminal for non-tech people" type of app, but currently it's just a simple highly-customizable terminal app lol.

SysCradle is built with Go (Wails) and React, focusing on a premium user experience and retro-modern aesthetics.

## Core Features (v0.2)

- **Multi-Tab Architecture**: Run concurrent, persistent background processes across multiple terminal tabs.
- **Advanced Context Menus**: Seamless right-click file/folder selection and automated path insertion.
- **Deep Theme & Effect Engine**: Build custom ANSI color palettes, load local fonts, and apply GPU-accelerated retro CRT effects (scanlines, flicker, glow).
- **Floating Settings Panel**: A draggable, non-blocking interface to tweak your terminal in real-time.

## Building & Development

If you want to tinker with the code or build it yourself:

1. Install [Go](https://go.dev/) and [Wails](https://wails.io/docs/gettingstarted/installation).
2. Navigate to the `syscradle/` directory.
3. **To develop:** Run `make dev` to launch the live-reloading environment.
4. **To build natively:** Run `./build_all.sh` to clean, compile, and automatically generate a portable Linux **AppImage**. (You can also run `make appimage`).

## Credits

Created by [Artfacility](https://artfacility.xyz/).
Licensed under MLP 2.0.
