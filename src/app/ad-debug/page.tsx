'use client'

import { useState, useRef, useEffect } from 'react'

export default function AdDebugPage() {
    const [url, setUrl] = useState('https://vidsrc.cc/v2/embed/movie/864075')
    const [script, setScript] = useState(`// Template: Interval Removal
// Use DevTools to find the class or ID of the ad overlay
// Common ad traits: high z-index, absolute position, full screen

const AD_SELECTORS = [
    '.ad-overlay', 
    'div[style*="z-index: 2147483647"]',
    '#player-overlay'
];

setInterval(() => {
    AD_SELECTORS.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
            console.log('Removing detected ad:', el);
            el.remove();
        });
    });
}, 1000);`)

    const webviewRef = useRef<any>(null)
    const [logs, setLogs] = useState<string[]>([])
    const [lockNavigation, setLockNavigation] = useState(false)

    // Construct preload path - assuming we are in dev or standard electron layout
    const preloadPath = typeof window !== 'undefined' && window.process
        ? `file://${(window.process as any).cwd()}/electron/preload-webview.js`
        : '';

    const toggleLockNavigation = () => {
        const newState = !lockNavigation;
        setLockNavigation(newState);
        if (webviewRef.current) {
            const code = newState
                ? `window.onbeforeunload = () => { return false; }; console.log('[System] Navigation Locked');`
                : `window.onbeforeunload = null; console.log('[System] Navigation Unlocked');`;
            webviewRef.current.executeJavaScript(code);
        }
    }

    const nukeAds = () => {
        if (webviewRef.current) {
            webviewRef.current.executeJavaScript('window.nukeAds ? window.nukeAds() : "Nuke function not ready"').then((result: any) => {
                setLogs(prev => [...prev, `[System]: ${result}`])
            });
        }
    }

    useEffect(() => {
        const webview = webviewRef.current
        if (!webview) return

        const handleConsole = (e: any) => {
            // Filter out some noise if needed
            setLogs(prev => [...prev.slice(-49), `[Console]: ${e.message}`])
        }

        const handleDomReady = () => {
            setLogs(prev => [...prev.slice(-49), '[System]: DOM Ready'])
        }

        webview.addEventListener('console-message', handleConsole)
        webview.addEventListener('dom-ready', handleDomReady)

        return () => {
            webview.removeEventListener('console-message', handleConsole)
            webview.removeEventListener('dom-ready', handleDomReady)
        }
    }, [])

    const loadUrl = () => {
        if (webviewRef.current) {
            webviewRef.current.src = url
        }
    }

    const openDevTools = () => {
        if (webviewRef.current) {
            webviewRef.current.openDevTools()
        }
    }

    const injectScript = () => {
        if (webviewRef.current) {
            try {
                webviewRef.current.executeJavaScript(script)
                setLogs(prev => [...prev, '[System]: Script injected'])
            } catch (err: any) {
                setLogs(prev => [...prev, `[Error]: ${err.message}`])
            }
        }
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4 flex flex-col gap-4">
            <div className="flex justify-between items-center bg-gray-800 p-3 rounded">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => window.location.href = '/'}
                        className="text-gray-400 hover:text-white flex items-center gap-1"
                    >
                        ← Back
                    </button>
                    <h1 className="text-xl font-bold">Ad Debugger & Remover</h1>
                </div>
                <div className="flex items-center gap-4 text-sm">
                    <label className="flex items-center gap-2 cursor-pointer bg-gray-700 px-3 py-1 rounded hover:bg-gray-600">
                        <input
                            type="checkbox"
                            checked={lockNavigation}
                            onChange={toggleLockNavigation}
                            className="w-4 h-4"
                        />
                        <span>Lock Navigation (Anti-Redirect)</span>
                    </label>
                    <span className="text-gray-400">
                        Use "Open DevTools" to inspect.
                    </span>
                </div>
            </div>

            <div className="flex gap-2 items-center">
                <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="flex-1 bg-gray-800 border border-gray-700 p-2 rounded text-white"
                    placeholder="Enter Embed URL"
                />
                <button onClick={loadUrl} className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 font-semibold">
                    Load URL
                </button>
                {/* @ts-ignore */}
                {typeof window !== 'undefined' && window.process && (window.process as any).type === 'renderer' && (
                    <button onClick={openDevTools} className="bg-green-600 px-4 py-2 rounded hover:bg-green-700 font-semibold">
                        Open DevTools
                    </button>
                )}
            </div>

            <div className="flex-1 flex gap-4 min-h-0 h-[calc(100vh-150px)]">
                <div className="flex-[2] border border-gray-700 rounded overflow-hidden relative bg-black">
                    {/* @ts-ignore */}
                    {/* @ts-ignore */}
                    {typeof window !== 'undefined' && window.process && (window.process as any).type === 'renderer' ? (
                        <webview
                            ref={webviewRef}
                            src={url}
                            className="w-full h-full"
                            preload={preloadPath}
                            // Enable node integration for testing if needed, but usually unsafe. 
                            // We just want to inject scripts.
                            webpreferences="contextIsolation=false"
                            allowpopups={true as any}
                        />
                    ) : (
                        <div className="w-full h-full relative">
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 bg-black/50 text-center p-4">
                                <p className="text-yellow-400 font-bold bg-black/80 p-2 rounded">
                                    ⚠️ Running in Browser Mode<br />
                                    <span className="text-sm font-normal text-white">
                                        Script injection and DevTools are disabled.<br />
                                        Use the Electron app for full debugging capabilities.
                                    </span>
                                </p>
                            </div>
                            <iframe
                                src={url}
                                className="w-full h-full"
                                allowFullScreen
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            />
                        </div>
                    )}
                </div>

                <div className="flex-1 flex flex-col gap-2 min-w-[300px]">
                    <div className="flex flex-col gap-2 flex-1">
                        <div className="flex justify-between items-center">
                            <label className="font-bold text-gray-300">Injection Script (JS)</label>
                            {/* @ts-ignore */}
                            {typeof window !== 'undefined' && window.process && (window.process as any).type === 'renderer' && (
                                <button
                                    onClick={nukeAds}
                                    className="bg-red-600 px-3 py-1 rounded hover:bg-red-700 text-xs font-bold uppercase tracking-wider"
                                >
                                    ☢️ Nuke Ads
                                </button>
                            )}
                        </div>
                        <textarea
                            value={script}
                            onChange={(e) => setScript(e.target.value)}
                            className="flex-1 bg-gray-800 border border-gray-700 p-2 rounded font-mono text-xs text-green-400 resize-none focus:outline-none focus:border-blue-500"
                            spellCheck={false}
                        />
                        {/* @ts-ignore */}
                        {typeof window !== 'undefined' && window.process && (window.process as any).type === 'renderer' ? (
                            <button onClick={injectScript} className="bg-purple-600 px-4 py-2 rounded hover:bg-purple-700 font-bold">
                                Run Script
                            </button>
                        ) : (
                            <div className="flex flex-col gap-2">
                                <button
                                    onClick={() => navigator.clipboard.writeText(script)}
                                    className="bg-gray-700 px-4 py-2 rounded hover:bg-gray-600 font-bold text-sm"
                                >
                                    Copy Script to Clipboard
                                </button>
                                <div className="text-xs text-gray-400 bg-gray-800 p-2 rounded">
                                    <strong>Browser Mode:</strong><br />
                                    1. Press <kbd className="bg-gray-700 px-1 rounded">F12</kbd> to open DevTools.<br />
                                    2. Go to <strong>Console</strong> tab.<br />
                                    3. Change context from "top" to the iframe (usually "vidsrc..." or similar).<br />
                                    4. Paste and run the script.
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="h-1/3 bg-black border border-gray-700 rounded p-2 overflow-auto font-mono text-xs">
                        <div className="text-gray-500 border-b border-gray-800 pb-1 mb-1">Logs</div>
                        {logs.map((log, i) => (
                            <div key={i} className="border-b border-gray-900 pb-1 mb-1 break-words">
                                {log.startsWith('[Error]') ? <span className="text-red-500">{log}</span> :
                                    log.startsWith('[System]') ? <span className="text-blue-400">{log}</span> :
                                        <span className="text-gray-300">{log}</span>}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
