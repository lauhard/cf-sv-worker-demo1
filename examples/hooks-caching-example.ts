import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
    const response = await resolve(event);
    
    // Add caching headers based on route
    if (event.url.pathname.startsWith('/api/')) {
        // API routes - cache for 5 minutes
        response.headers.set('Cache-Control', 'public, max-age=300, s-maxage=3600');
        response.headers.set('CDN-Cache-Control', 'max-age=3600');
    } else if (event.url.pathname.startsWith('/static/')) {
        // Static assets - cache for 1 year
        response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    } else {
        // Pages - cache for 1 minute
        response.headers.set('Cache-Control', 'public, max-age=60, s-maxage=300');
    }
    
    // Always add Vary header for better caching
    response.headers.set('Vary', 'Accept-Encoding');
    
    return response;
};