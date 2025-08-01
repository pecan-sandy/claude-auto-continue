// background.js (service worker)

// Default settings mirrored from content script
const DEFAULT_SETTINGS = {
  enabled: true,
  cooldown: 10000,
  keywords: [
    'max length',
    'limit reached',
    'continue?',
    'context length',
    'truncated',
    'limite',
    'longueur maxi',
    'continuar?',
    '继续',
    '続けて'
  ],
  debug: false
};

// Session starts when service worker loads
const SESSION_START = Date.now();

// Apply default settings on first install / update when keys are missing
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(null, (current) => {
    const toSet = {};
    for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
      if (!(k in current)) toSet[k] = v;
    }
    if (Object.keys(toSet).length) chrome.storage.sync.set(toSet);
  });

  // Initialize stats if not present
  chrome.storage.local.get(['totalCount', 'sessionCount'], (data) => {
    if (!('totalCount' in data)) {
      chrome.storage.local.set({ totalCount: 0 });
    }
    // Always reset session count on install/update
    chrome.storage.local.set({ sessionCount: 0 });
  });
});

// Reset session count when browser starts
chrome.runtime.onStartup.addListener(() => {
  chrome.storage.local.set({ sessionCount: 0 });
});

function updateBadge(enabled) {
  if (enabled) {
    chrome.action.setBadgeText({ text: '' }); // Clear
  } else {
    chrome.action.setBadgeText({ text: 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: '#808080' });
  }
}

// Update badge with count temporarily
function flashBadgeCount(count) {
  chrome.action.setBadgeText({ text: count.toString() });
  chrome.action.setBadgeBackgroundColor({ color: '#6366f1' });
  
  // Add bounce animation to icon
  chrome.action.setIcon({
    path: {
      "16": "images/icon16.png",
      "48": "images/icon48.png",
      "128": "images/icon128.png"
    }
  });
  
  // Clear after 2 seconds
  setTimeout(() => {
    chrome.storage.sync.get('enabled', (data) => {
      updateBadge(data.enabled);
    });
  }, 2000);
}

// Set pulsing icon when monitoring
function setPulsingIcon(enabled) {
  if (enabled) {
    // You can implement actual pulsing by alternating between different icon states
    // For now, we'll just ensure the icon is set correctly
    chrome.action.setIcon({
      path: {
        "16": "images/icon16.png",
        "48": "images/icon48.png",
        "128": "images/icon128.png"
      }
    });
  }
}

// Listen for toggle keyboard command
chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-extension') {
    chrome.storage.sync.get('enabled', (data) => {
      const newVal = !data.enabled;
      chrome.storage.sync.set({ enabled: newVal });
      updateBadge(newVal);
    });
  }
});

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'setBadge') {
    chrome.action.setBadgeText({ text: msg.text });
    if (msg.color) {
      chrome.action.setBadgeBackgroundColor({ color: msg.color });
    }
  } else if (msg.type === 'updateBadge') {
    updateBadge(msg.enabled);
  } else if (msg.type === 'autoContinue') {
    // Update stats when auto-continue happens
    chrome.storage.local.get(['sessionCount', 'totalCount'], (data) => {
      const newSessionCount = (data.sessionCount || 0) + 1;
      const newTotalCount = (data.totalCount || 0) + 1;
      
      chrome.storage.local.set({ 
        sessionCount: newSessionCount,
        totalCount: newTotalCount,
        lastActionTime: Date.now()
      });

      // Flash the count on badge
      flashBadgeCount(newSessionCount);

      // Send update to any open popups
      chrome.runtime.sendMessage({
        type: 'statsUpdate',
        sessionCount: newSessionCount,
        totalCount: newTotalCount,
        lastActionTime: Date.now()
      }).catch(() => {
        // Ignore errors if popup is closed
      });
      
      // Log for monitoring
      console.log(`Auto-continue #${newSessionCount} triggered`);
    });
  } else if (msg.type === 'monitoringStatus') {
    // Broadcast monitoring status to popup
    chrome.runtime.sendMessage({
      type: 'monitoringStatusUpdate',
      isMonitoring: msg.isMonitoring
    }).catch(() => {
      // Ignore if popup is closed
    });
  }
});

// Keep badge state in sync when settings change
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync' || !changes.enabled) return;
  updateBadge(changes.enabled.newValue);
});

// Initialize badge on startup
chrome.storage.sync.get('enabled', (data) => {
  updateBadge(data.enabled !== false);
});