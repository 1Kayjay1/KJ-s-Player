# KJS Player - Desktop App

This project has been configured to run as a downloadable desktop application using Electron.

## Prerequisites

- Node.js installed
- Dependencies installed (`npm install`)

## Development

### Web Development Mode
```bash
npm run dev
```
Open http://localhost:3000 in your browser.

### Desktop Development Mode
Due to some compatibility issues with the tooling on Windows, use this two-step approach:

1. In one terminal, start the Next.js dev server:
```bash
npm run dev
```

2. In another terminal, after the dev server is ready (localhost:3000), run:
```bash
npm run electron:start
```

## Building for Production

### Build the Desktop App (Installer)
```bash
npm run electron:build
```
This creates an installer (NSIS on Windows, DMG on Mac, AppImage on Linux) in the `dist` folder.

### Build the Desktop App (Unpacked, for testing)
```bash
npm run build
npm run electron:start
```
First build the Next.js static export, then run Electron directly.

## Configuration

- **Main Process**: `electron/main.js`
- **Preload Script**: `electron/preload.js`
- **Builder Config**: `package.json` (under `build` key)

## New Features

### Fixed: Host Party Button Overlap
The "Host Party" button was moved into the PlayerOverlay component to prevent overlapping with episode navigation controls on TV show watch pages.

### Autoplay Feature (TV Shows)
- When watching TV shows, an autoplay overlay will appear near the end of episodes
- The overlay shows a progress bar counting down 15 seconds
- Users can click "Play Now" to skip to the next episode immediately
- Users can click "Cancel" to dismiss and disable autoplay for the session
- Toggle autoplay on/off in the settings menu (gear icon)
- Preference is saved to localStorage

### Desktop App
- Full Electron integration for running as a native desktop application
- Static file serving from the built Next.js output
- Cross-platform support (Windows, macOS, Linux)

## Output Locations

- **Web Build**: `out/` folder (static HTML export)
- **Desktop Build**: `dist/` folder (Electron packages)
- **Desktop Executable (Windows)**: `dist/win-unpacked/KJS Player.exe`
