document.addEventListener('DOMContentLoaded', () => {
  const checkbox = document.getElementById('enabledCheckbox');
  const openOptions = document.getElementById('openOptions');
  const statusDot = document.getElementById('statusDot');
  const statusMessage = document.getElementById('statusMessage');
  const monitoringIndicator = document.getElementById('monitoringIndicator');
  const sessionCount = document.getElementById('sessionCount');
  const totalCount = document.getElementById('totalCount');
  const lastAction = document.getElementById('lastAction');
  const lastActionTime = document.getElementById('lastActionTime');
  const themeToggle = document.getElementById('themeToggle');
  
  // Theme management
  function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    
    document.documentElement.setAttribute('data-theme', theme);
  }
  
  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  }
  
  // Initialize theme
  initTheme();
  
  // Theme toggle handler
  themeToggle.addEventListener('click', toggleTheme);

  // Update UI based on enabled state
  function updateUI(enabled) {
    if (enabled) {
      statusDot.classList.add('active');
      statusMessage.textContent = 'Monitoring for continues';
      monitoringIndicator.classList.add('active');
    } else {
      statusDot.classList.remove('active');
      statusMessage.textContent = 'Extension disabled';
      monitoringIndicator.classList.remove('active');
    }
  }

  // Format relative time
  function formatRelativeTime(timestamp) {
    if (!timestamp) return 'Never';
    
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) { // Less than 1 minute
      return 'Just now';
    } else if (diff < 3600000) { // Less than 1 hour
      const minutes = Math.floor(diff / 60000);
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diff < 86400000) { // Less than 1 day
      const hours = Math.floor(diff / 3600000);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diff / 86400000);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  }

  // Load initial state
  chrome.storage.sync.get({ enabled: true }, (data) => {
    checkbox.checked = !!data.enabled;
    updateUI(data.enabled);
  });

  // Load stats
  chrome.storage.local.get({ 
    sessionCount: 0, 
    totalCount: 0, 
    lastActionTime: null 
  }, (data) => {
    sessionCount.textContent = data.sessionCount || 0;
    totalCount.textContent = data.totalCount || 0;
    
    if (data.lastActionTime) {
      lastAction.classList.add('show');
      lastActionTime.textContent = formatRelativeTime(data.lastActionTime);
    }
  });

  // Update last action time periodically
  setInterval(() => {
    chrome.storage.local.get({ lastActionTime: null }, (data) => {
      if (data.lastActionTime) {
        lastAction.classList.add('show');
        lastActionTime.textContent = formatRelativeTime(data.lastActionTime);
      }
    });
  }, 30000); // Update every 30 seconds

  // Persist changes
  checkbox.addEventListener('change', () => {
    const enabled = checkbox.checked;
    chrome.storage.sync.set({ enabled });
    updateUI(enabled);
    
    // Show toast notification
    if (enabled) {
      Toast.success('Auto-Continue enabled');
    } else {
      Toast.info('Auto-Continue disabled');
    }
    
    // Send message to update badge
    chrome.runtime.sendMessage({ 
      type: 'updateBadge', 
      enabled 
    });
  });

  openOptions.addEventListener('click', (e) => {
    e.preventDefault();
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime.getURL('options.html'));
    }
  });

  // Listen for live updates from background
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'statsUpdate') {
      sessionCount.textContent = message.sessionCount || 0;
      totalCount.textContent = message.totalCount || 0;
      
      if (message.lastActionTime) {
        lastAction.classList.add('show');
        lastActionTime.textContent = formatRelativeTime(message.lastActionTime);
      }
    }
  });
});