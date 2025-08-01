const DEFAULTS = {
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
  ].join('\n'),
  debug: false
};

const cooldownEl = document.getElementById('cooldown');
const keywordsEl = document.getElementById('keywords');
const debugEl = document.getElementById('debugCheckbox');
const saveBtn = document.getElementById('saveBtn');
const restoreBtn = document.getElementById('restoreBtn');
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

function loadSettings() {
  chrome.storage.sync.get({ cooldown: 10000, keywords: DEFAULTS.keywords.split('\n'), debug: false }, (data) => {
    cooldownEl.value = data.cooldown;
    keywordsEl.value = Array.isArray(data.keywords) ? data.keywords.join('\n') : data.keywords;
    debugEl.checked = !!data.debug;
  });
}

function saveSettings() {
  const cooldown = parseInt(cooldownEl.value, 10) || 10000;
  const keywords = keywordsEl.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const debug = debugEl.checked;
  chrome.storage.sync.set({ cooldown, keywords, debug }, () => {
    Toast.success('Settings saved successfully!');
  });
}

function restoreDefaults() {
  cooldownEl.value = DEFAULTS.cooldown;
  keywordsEl.value = DEFAULTS.keywords;
  debugEl.checked = DEFAULTS.debug;
  Toast.info('Settings restored to defaults');
}

saveBtn.addEventListener('click', saveSettings);
restoreBtn.addEventListener('click', restoreDefaults);

document.addEventListener('DOMContentLoaded', loadSettings); 