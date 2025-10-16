// Example of KV-based caching (add this to your wrangler.toml first)
import type { RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ request, platform }) => {
    const cacheKey = 'products-list';
    const CACHE_TTL = 3600; // 1 hour
    
    // Try KV cache first
    const cached = await platform?.env?.PRODUCTS_CACHE?.get(cacheKey, 'json');
    
    if (cached && cached.timestamp > Date.now() - (CACHE_TTL * 1000)) {
        return new Response(JSON.stringify(cached.data), {
            headers: {
                'Content-Type': 'application/json',
                'x-cache-status': 'KV-HIT',
                'Cache-Control': 'public, max-age=300'
            }
        });
    }
    
    // Cache miss - fetch and store
    const upstreamResponse = await fetch('https://api.escuelajs.co/api/v1/products');
    const products = await upstreamResponse.json();
    
    // Store in KV
    await platform?.env?.PRODUCTS_CACHE?.put(cacheKey, JSON.stringify({
        data: products,
        timestamp: Date.now()
    }), { expirationTtl: CACHE_TTL });
    
    return new Response(JSON.stringify(products), {
        headers: {
            'Content-Type': 'application/json',
            'x-cache-status': 'KV-MISS',
            'Cache-Control': 'public, max-age=300'
        }
    });
};