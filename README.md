# Claude Auto-Continue

A Chrome extension that automatically sends "continue" when Claude reaches its maximum response length, keeping your conversations flowing seamlessly.

![Claude Auto-Continue](https://img.shields.io/badge/Version-1.2.0-blue?style=flat-square)
![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

## Features

- **Automatic Continuation**: Detects when Claude hits its response limit and automatically sends "continue"
- **Smart Detection**: Uses multiple detection methods including keyword matching and button detection
- **Customizable Keywords**: Configure trigger phrases in multiple languages
- **Real-time Statistics**: Track session and lifetime auto-continue counts
- **Visual Feedback**: Badge notifications and toast messages
- **Dark/Light Theme**: Toggle between themes in both popup and settings
- **Keyboard Shortcut**: Quick toggle with `Ctrl+Shift+K`
- **Debug Mode**: Console logging for troubleshooting
- **Configurable Cooldown**: Prevent rapid-fire continues with adjustable delay

## Screenshots

### Extension Popup
The main interface shows current status, statistics, and quick toggle:

- **Status Indicator**: Visual feedback when monitoring is active
- **Session Statistics**: Count of auto-continues in current session
- **All-time Statistics**: Total lifetime auto-continue count
- **Theme Toggle**: Switch between light and dark modes
- **Settings Access**: Quick link to advanced configuration

### Advanced Settings
Comprehensive configuration options:

- **Cooldown Period**: Adjust delay between auto-continues (1000ms minimum)
- **Trigger Phrases**: Customize keywords that trigger continuation
- **Debug Mode**: Enable detailed console logging
- **Theme Preferences**: Persistent theme selection

## Installation

### From Chrome Web Store
*(Coming soon - this extension is not yet published)*

### Manual Installation (Developer Mode)

1. **Download the Extension**:
   ```bash
   git clone https://github.com/pecan-sandy/claude-auto-continue.git
   cd claude-auto-continue
   ```

2. **Open Chrome Extensions**:
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)

3. **Load the Extension**:
   - Click "Load unpacked"
   - Select the `claude-auto-continue` folder
   - The extension will appear in your extensions list

4. **Pin the Extension** (Optional):
   - Click the puzzle piece icon in Chrome toolbar
   - Pin "Claude Auto-Continue" for easy access

## Usage

### Quick Start

1. **Navigate to Claude.ai**
2. **Enable the Extension**: Click the extension icon and toggle "Auto-Continue"
3. **Start Chatting**: The extension will automatically detect when Claude reaches its limit
4. **Monitor Activity**: Watch the badge counter and popup statistics

### Keyboard Shortcut

Press `Ctrl+Shift+K` to quickly toggle the extension on/off without opening the popup.

### Configuration

Click "Advanced Settings" in the popup to customize:

- **Cooldown Period**: Default 10 seconds (10000ms)
- **Trigger Keywords**: Built-in support for multiple languages:
  - English: "max length", "limit reached", "continue?", "context length", "truncated"
  - French: "limite", "longueur maxi"
  - Spanish: "continuar?"
  - Chinese: "继续"
  - Japanese: "続けて"

## Technical Architecture

### File Structure

```
claude-auto-continue/
├── manifest.json          # Extension configuration
├── background.js           # Service worker (background script)
├── content.js             # Claude.ai page interaction
├── popup.html/js          # Extension popup interface
├── options.html/js        # Settings page
├── toast.js/css          # Notification system
└── images/               # Extension icons
```

### Core Components

#### Content Script (`content.js`)
- **Page Monitoring**: Uses MutationObserver to detect DOM changes
- **Element Detection**: Finds continue buttons and input fields using robust selectors
- **Keyword Matching**: Regex-based detection of limit-reached messages
- **Auto-interaction**: Simulates user input and button clicks
- **Debouncing**: Prevents rapid successive actions

#### Background Script (`background.js`)
- **Settings Management**: Handles extension configuration via chrome.storage
- **Statistics Tracking**: Maintains session and lifetime counters
- **Badge Updates**: Manages extension icon badge states
- **Message Routing**: Coordinates communication between components

#### Popup Interface (`popup.js`)
- **Real-time Status**: Shows current monitoring state
- **Statistics Display**: Live updates of auto-continue counts
- **Theme Management**: Persistent light/dark mode switching
- **Settings Access**: Quick navigation to advanced options

#### Settings Page (`options.js`)
- **Configuration UI**: Advanced settings management
- **Input Validation**: Ensures proper cooldown values and keyword formats
- **Default Restoration**: Reset to factory settings
- **Theme Persistence**: Consistent theming across all pages

### Detection Methods

1. **Button Detection**: Searches for visible "Continue" buttons in multiple languages
2. **Keyword Matching**: Scans last message for limit-related phrases
3. **Input Simulation**: Types "continue" and simulates Enter keypress
4. **Fallback Polling**: 3-second interval check as backup

### Multi-language Support

Built-in keywords for:
- **English**: Standard Claude limit messages
- **French**: "limite", "longueur maxi"
- **Spanish**: "continuar?"
- **Chinese (Simplified)**: "继续"
- **Japanese**: "続けて"

## Settings Reference

### Default Configuration

```javascript
{
  enabled: true,           // Extension active state
  cooldown: 10000,        // 10 seconds between actions
  keywords: [             // Trigger phrases
    'max length',
    'limit reached',
    'continue?',
    'context length',
    'truncated',
    // ... additional languages
  ],
  debug: false            // Console logging disabled
}
```

### Customization Options

- **Cooldown Period**: 1000ms to unlimited (recommended: 5000-15000ms)
- **Custom Keywords**: Add your own trigger phrases (one per line)
- **Debug Mode**: Enable for troubleshooting and development

## Development

### Prerequisites

- Chrome Browser (version 88+)
- Basic understanding of Chrome Extensions Manifest V3

### Local Development

1. **Clone Repository**:
   ```bash
   git clone https://github.com/pecan-sandy/claude-auto-continue.git
   cd claude-auto-continue
   ```

2. **Load in Chrome**:
   - Open `chrome://extensions/`
   - Enable Developer mode
   - Click "Load unpacked" and select the project folder

3. **Development Workflow**:
   - Make changes to source files
   - Click "Reload" in Chrome extensions page
   - Test on claude.ai

### Project Structure

- **Manifest V3**: Uses modern Chrome extension APIs
- **Service Worker**: Background script for persistent functionality
- **Content Scripts**: Direct page interaction with Claude.ai
- **Chrome Storage**: Synced settings across devices
- **Modern CSS**: CSS custom properties with light/dark themes

### Key APIs Used

- `chrome.storage.sync`: Settings synchronization
- `chrome.action`: Badge and popup management
- `chrome.commands`: Keyboard shortcuts
- `chrome.runtime`: Message passing between components
- `MutationObserver`: DOM change detection

## Contributing

Contributions are welcome! Please feel free to submit issues, feature requests, or pull requests.

### Development Guidelines

1. **Code Style**: Follow existing patterns and conventions
2. **Testing**: Test thoroughly on claude.ai before submitting
3. **Documentation**: Update README for significant changes
4. **Backwards Compatibility**: Maintain compatibility with existing settings

### Reporting Issues

When reporting bugs, please include:
- Chrome version
- Extension version
- Steps to reproduce
- Console errors (if debug mode enabled)
- Screenshots (if applicable)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built for the Claude.ai community
- Inspired by the need for seamless AI conversations
- Thanks to all users who provide feedback and suggestions

## Roadmap

- [ ] Chrome Web Store publication
- [ ] Firefox/Edge compatibility
- [ ] Advanced triggering rules
- [ ] Custom continue messages
- [ ] Usage analytics dashboard
- [ ] Export/import settings

---

**Note**: This extension is not affiliated with Anthropic or Claude.ai. It's a community-built tool to enhance the user experience. 
