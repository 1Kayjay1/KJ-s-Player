/**
 * Cloudflare Worker - Stream Extractor Proxy
 * 
 * Deploy this to Cloudflare Workers (free tier: 100k requests/day)
 * 
 * Setup Instructions:
 * 1. Go to https://dash.cloudflare.com/
 * 2. Click "Workers & Pages" in sidebar
 * 3. Click "Create Application" -> "Create Worker"
 * 4. Name it (e.g., "stream-proxy")
 * 5. Click "Deploy"
 * 6. Click "Edit Code"
 * 7. Paste this entire file
 * 8. Click "Save and Deploy"
 * 9. Copy your worker URL (e.g., https://stream-proxy.YOUR_SUBDOMAIN.workers.dev)
 * 10. Update the WORKER_URL in the app
 */

export default {
    async fetch(request, env, ctx) {
        // Handle CORS preflight
        if (request.method === 'OPTIONS') {
            return new Response(null, {
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type',
                },
            });
        }

        const url = new URL(request.url);
        const targetUrl = url.searchParams.get('url');
        const tmdbId = url.searchParams.get('tmdb');
        const type = url.searchParams.get('type') || 'movie';
        const season = url.searchParams.get('s') || '1';
        const episode = url.searchParams.get('e') || '1';

        // If direct URL provided, proxy it
        if (targetUrl) {
            try {
                const response = await fetch(targetUrl, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                        'Referer': 'https://player.autoembed.cc/',
                    },
                });

                const body = await response.text();

                return new Response(body, {
                    headers: {
                        'Access-Control-Allow-Origin': '*',
                        'Content-Type': response.headers.get('Content-Type') || 'text/plain',
                    },
                });
            } catch (err) {
                return new Response(JSON.stringify({ error: err.message }), {
                    status: 500,
                    headers: {
                        'Access-Control-Allow-Origin': '*',
                        'Content-Type': 'application/json',
                    },
                });
            }
        }

        // If TMDB ID provided, try to extract stream
        if (tmdbId) {
            const embedUrl = type === 'movie'
                ? `https://player.autoembed.cc/embed/movie/${tmdbId}`
                : `https://player.autoembed.cc/embed/tv/${tmdbId}/${season}/${episode}`;

            try {
                // Fetch the embed page
                const response = await fetch(embedUrl, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    },
                });

                const html = await response.text();

                // Try to find m3u8 URL in the HTML
                const m3u8Match = html.match(/https?:\/\/[^\s"'<>]+\.m3u8[^\s"'<>]*/gi);

                // Also look for encoded/obfuscated URLs
                const base64Matches = html.match(/atob\(["']([^"']+)["']\)/g);
                let decodedUrls = [];
                if (base64Matches) {
                    for (const match of base64Matches) {
                        try {
                            const b64 = match.match(/atob\(["']([^"']+)["']\)/)[1];
                            const decoded = atob(b64);
                            if (decoded.includes('.m3u8')) {
                                decodedUrls.push(decoded);
                            }
                        } catch { }
                    }
                }

                // Look for JSON with stream data
                const jsonMatches = html.match(/\{[^{}]*"(file|source|url|stream)":\s*"([^"]+)"[^{}]*\}/gi);
                let jsonUrls = [];
                if (jsonMatches) {
                    for (const match of jsonMatches) {
                        const urlMatch = match.match(/"(https?:\/\/[^"]+)"/g);
                        if (urlMatch) {
                            jsonUrls.push(...urlMatch.map(u => u.replace(/"/g, '')));
                        }
                    }
                }

                const allUrls = [
                    ...(m3u8Match || []),
                    ...decodedUrls,
                    ...jsonUrls.filter(u => u.includes('.m3u8')),
                ];

                return new Response(JSON.stringify({
                    success: allUrls.length > 0,
                    embedUrl,
                    streams: allUrls,
                    htmlLength: html.length,
                    note: allUrls.length === 0
                        ? 'Stream URL is loaded dynamically via JavaScript. Manual extraction required.'
                        : 'Found potential stream URLs',
                }), {
                    headers: {
                        'Access-Control-Allow-Origin': '*',
                        'Content-Type': 'application/json',
                    },
                });

            } catch (err) {
                return new Response(JSON.stringify({
                    success: false,
                    error: err.message
                }), {
                    status: 500,
                    headers: {
                        'Access-Control-Allow-Origin': '*',
                        'Content-Type': 'application/json',
                    },
                });
            }
        }

        // Usage instructions
        return new Response(JSON.stringify({
            usage: {
                proxy: '?url=<encoded_url>',
                extract: '?tmdb=<id>&type=movie|tv&s=<season>&e=<episode>',
            },
            examples: [
                '?tmdb=385687&type=movie',
                '?tmdb=93405&type=tv&s=2&e=1',
                '?url=https://example.com/video.m3u8',
            ],
        }), {
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json',
            },
        });
    },
};
