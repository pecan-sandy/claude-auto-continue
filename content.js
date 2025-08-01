// content.js

// ---------- Dynamic Settings via chrome.storage ----------
const DEFAULT_SETTINGS = {
    enabled: true,
    cooldown: 10000, // milliseconds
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

let SETTINGS = { ...DEFAULT_SETTINGS };
let ACTION_DEBOUNCE_MS = SETTINGS.cooldown;
let keywordRegex = new RegExp(SETTINGS.keywords.join('|'), 'i');

function applySettings(newValues = {}) {
    SETTINGS = { ...SETTINGS, ...newValues };
    ACTION_DEBOUNCE_MS = SETTINGS.cooldown;
    keywordRegex = new RegExp(SETTINGS.keywords.join('|'), 'i');
    if (SETTINGS.debug) console.debug('Claude Auto-Continue: settings updated', SETTINGS);
}

chrome.storage.sync.get(DEFAULT_SETTINGS, (data) => {
    applySettings(data);
});

chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    const updated = {};
    for (const [key, { newValue }] of Object.entries(changes)) {
        updated[key] = newValue;
    }
    applySettings(updated);
});
// ---------------------------------------------------------

// Configuration
let lastActionTime = 0;

// Helper: Find the Claude input area (improved selector list for robustness)
const getInputElement = () =>
    document.querySelector('textarea[aria-label*="Send Message" i], textarea[data-testid="prompt-textarea"], textarea') ||
    document.querySelector('input[type="text"]');

// Helper: simulate typing + Enter in Claude's input box
function sendContinue() {
    if (!SETTINGS.enabled) return false;
    // Debounce check
    if (Date.now() - lastActionTime < ACTION_DEBOUNCE_MS) return false;
    const textarea = getInputElement();
    if (!textarea) {
        if (SETTINGS.debug) console.debug('Claude Auto-Continue: input textarea not found');
        chrome.runtime?.sendMessage?.({ type: 'setBadge', text: '!', color: '#FF0000' });
        return false;
    }
    chrome.runtime?.sendMessage?.({ type: 'setBadge', text: '', color: '#000000' });
    textarea.focus();
    // set value and dispatch input event
    textarea.value = 'continue';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));

    // simulate Enter keypress
    textarea.dispatchEvent(new KeyboardEvent('keydown', {
        bubbles: true,
        cancelable: true,
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        charCode: 0
    }));
    lastActionTime = Date.now();
    
    // Report auto-continue to background
    chrome.runtime?.sendMessage?.({ type: 'autoContinue' });
    
    // Log for debugging
    if (SETTINGS.debug) console.log('Claude Auto-Continue: Sent continue via text input');
    
    return true; // Indicate success
}

// Helper: click any visible "Continue" button (Update selector for robustness if possible!)
function clickContinueButton() {
    if (!SETTINGS.enabled) return false;
    // Debounce check
    if (Date.now() - lastActionTime < ACTION_DEBOUNCE_MS) return false;
    const btn = Array.from(document.querySelectorAll('button'))
        .find(b => /^(continue|continuer|continuar|继续|続けて)/i.test(b.textContent.trim()));
    if (btn) {
        btn.click();
        lastActionTime = Date.now();
        chrome.runtime?.sendMessage?.({ type: 'setBadge', text: '', color: '#000000' });
        
        // Report auto-continue to background
        chrome.runtime?.sendMessage?.({ type: 'autoContinue' });
        
        // Log for debugging
        if (SETTINGS.debug) console.log('Claude Auto-Continue: Clicked continue button');
        
        return true; // Indicate success
    }
    return false; // Indicate failure
}

// Combined check function
function checkForContinuation() {
    if (!SETTINGS.enabled) return false;
    // Skip if we acted recently
    if (Date.now() - lastActionTime < ACTION_DEBOUNCE_MS) return false;
    // Prioritize clicking the button if available
    if (clickContinueButton()) {
        return true;
    }

    // If no button, check the last message text (Update selector for robustness!)
    const bubbles = document.querySelectorAll('.chat-message, .message, [data-testid="chat-message"], [data-message-id]');
    if (bubbles.length) {
        const last = bubbles[bubbles.length - 1];
        if (last && keywordRegex.test(last.textContent)) {
            return sendContinue();
        }
    }
    return false; // Nothing to do
}

// Track monitoring state
let isMonitoring = false;

// Observer to detect new chat messages or button appear
// Consider targeting a more specific container if possible instead of document.body
const observer = new MutationObserver(mutations => {
    // Use requestAnimationFrame to avoid potential layout issues and redundant checks
    requestAnimationFrame(() => {
        checkForContinuation();
    });
});

// Start monitoring
function startMonitoring() {
    // Try to observe a narrower container if it exists, else fall back to body
    const targetNode = document.querySelector('[data-testid="conversation-pane"], .chat-container, main') || document.body;
    observer.observe(targetNode, {
        childList: true,
        subtree: true
    });
    isMonitoring = true;
    chrome.runtime?.sendMessage?.({ type: 'monitoringStatus', isMonitoring: true });
}

// Initialize monitoring
startMonitoring();

// (Optional) you can also poll every few seconds as a fallback
setInterval(() => {
    checkForContinuation();
}, 3000);
