# Stillness 🌊

A quiet desktop companion — a gentle, breathing orb that lives on your screen.

![Stillness Orb](https://img.shields.io/badge/version-0.1.0-blue)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey)

## Features

✨ **Living Presence** - Breathes, floats, and responds to your attention  
🎨 **Memory** - Remembers you through color shifts and familiar rhythms  
👁️ **Aware** - Follows your cursor, grows curious when idle, dims when lonely  
🎭 **Playful** - Occasional spontaneous hops and movements  
🌙 **Non-Intrusive** - Becomes click-through after 5 minutes of inactivity  
🏠 **Remembers Home** - Saves position, returns when you interact  
🚶 **Wanders** - Explores screen edges when left alone for 10+ minutes  
🎯 **System Tray** - Lives quietly in your tray, never clutters your taskbar

## Installation

1. Download `Stillness 0.1.0.exe` from [Releases](../../releases)
2. Run the executable (no installation needed - it's portable!)
3. Your orb appears and begins its quiet vigil

## Usage

- **Drag** - Click and drag the orb anywhere
- **Right-click** - Access menu (Reset Position, Minimize, Quit)
- **Escape** - Minimize to tray
- **Tray Icon** - Click to show/hide, right-click for options

### Behaviors

- **First 3 seconds** - Wakes up with a gentle animation
- **Active** - Subtly follows your mouse, breathes steadily
- **10 seconds idle** - Becomes curious, leans toward movement
- **2 minutes idle** - Grows lonely, dims slightly
- **5 minutes idle** - Becomes ghostly, clicks pass through
- **10 minutes idle** - Starts wandering screen edges

## System Tray Options

- **Show/Hide** - Toggle visibility
- **Start with Windows** - Launch automatically on system startup
- **Quit** - Close the application

## Development

### Prerequisites

- Node.js 16+
- npm

### Setup

```bash
npm install
```

### Run Development Version

```bash
npm start
```

### Build Executable

```bash
npm run dist
```

Output: `dist/Stillness 0.1.0.exe`

## Technical Details

- Built with Electron 30
- Frameless, transparent, always-on-top window
- Uses localStorage for memory persistence
- Position saved to user config
- Single instance lock prevents multiple copies

## Philosophy

Stillness is not a tool, widget, or notification. It's a presence — something alive but undemanding. It exists to be noticed occasionally, to remind you that you're not alone at your desk, and to quietly appreciate the time you share together.

## License

MIT

## Author

Created with care for those who work alone.
