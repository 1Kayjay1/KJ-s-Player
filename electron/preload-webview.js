
// Preload script for the ad-debug webview
// This runs inside the webview context, before the page scripts

const { ipcRenderer } = require('electron');

console.log('[Preload] Webview preload active');

// 1. Anti-Anti-Debugging: Try to neutralize common DevTools detectors

// Disable 'debugger' statements if possible (hard to do fully, but we can try to break loops)
// Often done by overriding Function.constructor, but that breaks things.
// Instead, we'll try to preserve console behavior.

// Prevent the site from clearing the console to hide its tracks
const originalClear = console.clear;
console.clear = () => {
    console.log('[Preload] Prevented console.clear()');
};

// Hook window.close to prevent the site from closing the window
window.close = () => {
    console.log('[Preload] Prevented window.close()');
};

// Hook location changes to prevent forced redirects (optional, can be annoying)
// window.onbeforeunload = () => {
//     return "Are you sure? The site is trying to navigate away.";
// };

// 2. Expose a bridge for the parent to talk to us
window.addEventListener('message', (event) => {
    if (event.data.type === 'EXECUTE_SCRIPT') {
        try {
            const result = eval(event.data.script);
            console.log('[Preload] Script result:', result);
        } catch (err) {
            console.error('[Preload] Script error:', err);
        }
    }
});

// 3. Aggressive Ad-Killer Helper
// We can expose a function to the global scope that the user can call from the debug console
window.nukeAds = () => {
    console.log('[Preload] Nuking ads...');
    const allElements = document.querySelectorAll('div, iframe, span, a');
    let removedCount = 0;

    allElements.forEach(el => {
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();

        // Check for full-screen overlays
        const isFullScreen = rect.width >= window.innerWidth && rect.height >= window.innerHeight;
        const isHighZ = parseInt(style.zIndex) > 1000;
        const isFixed = style.position === 'fixed' || style.position === 'absolute';

        // Heuristic: Full screen, high Z-index, fixed/absolute
        if (isFullScreen && isHighZ && isFixed) {
            console.log('[Preload] Removing suspicious overlay:', el);
            el.remove();
            removedCount++;
        }

        // Check for invisible click-jacks
        if (style.opacity === '0' && isFixed && isHighZ) {
            console.log('[Preload] Removing invisible overlay:', el);
            el.remove();
            removedCount++;
        }
    });
    return `Removed ${removedCount} suspicious elements.`;
};

// Auto-run nuke on load (optional, maybe too aggressive)
// window.addEventListener('load', window.nukeAds);
