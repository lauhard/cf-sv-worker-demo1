import type { RequestHandler } from '@sveltejs/kit';
import { jsonResponse } from '$lib/helper';
import { CFR2 } from '$lib/cloudflare-helper';

// This file handles GET /api/images/[key]
export const GET: RequestHandler = async ({ request, url, platform }) => {
    console.log("GET request URL:", url.pathname);
    
    if (!platform) {
        return jsonResponse({ error: 'Platform not available' }, 500);
    }

    // Check if a key is provided as query parameter
    // Example: /api/images?key=1760173153276-demo
    const key = url.searchParams.get('key');
    
    if (!key) {
        // List all images or return available endpoints
        return jsonResponse({ 
            message: 'Image API',
            usage: {
                upload: 'PUT /api/images with FormData',
                retrieve: 'GET /api/images/[key] or GET /api/images?key=[key]'
            }
        }, 200);
    }

    try {
        const cfR2 = new CFR2(platform);
        const bucket = cfR2.getBucket('demo');
        
        if (!bucket) {
            return jsonResponse({ error: 'R2 bucket not found' }, 500);
        }

        const resource = await bucket.get(key);
        
        if (!resource) {
            return jsonResponse({ error: `Image '${key}' not found` }, 404);
        }

        // Return image metadata (not the actual image)
        return jsonResponse({
            success: true,
            key: key,
            size: resource.size,
            etag: resource.etag,
            httpMetadata: resource.httpMetadata,
            customMetadata: resource.customMetadata,
            uploaded: resource.uploaded?.toISOString()
        }, 200);
        
    } catch (error) {
        console.error('Error retrieving image:', error);
        return jsonResponse({ error: 'Failed to retrieve image' }, 500);
    }
}