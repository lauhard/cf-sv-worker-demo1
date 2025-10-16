// Simple R2 upload helper for your demo bucket
import { jsonResponse } from '$lib/helper';

export async function uploadToR2(file: File, platform: Readonly<App.Platform>) {
    // Your R2 bucket from wrangler.jsonc
    const bucket = platform.env.demo as R2Bucket;
    if (!bucket) {
        throw new Error('R2 bucket "demo" not found');
    }

    // Generate unique key
    const timestamp = Date.now();
    const randomId = crypto.randomUUID().substring(0, 8);
    const extension = file.name.split('.').pop() || 'jpg';
    const key = `images/${timestamp}-${randomId}.${extension}`;

    // **ANSWER: YES, ArrayBuffer is perfect for R2**
    const arrayBuffer = await file.arrayBuffer();

    // Upload to R2
    const result = await bucket.put(key, arrayBuffer, {
        httpMetadata: {
            // ✅ ESSENTIAL - Tells browsers how to handle the file
            contentType: file.type, // e.g., 'image/jpeg', 'image/png'
            
            // ✅ PERFORMANCE - Controls caching behavior
            cacheControl: 'public, max-age=31536000, immutable', // 1 year cache
            
            // 🔧 OPTIONAL - Additional HTTP headers
            contentLanguage: 'en-US', // Language of content
            contentEncoding: 'gzip', // If compressed (usually auto-handled)
            contentDisposition: `inline; filename="${file.name}"`, // How to display file
            
            // 🛡️ SECURITY - Prevent some attacks
            // contentSecurityPolicy: "default-src 'self'",
        },
        customMetadata: {
            // 📝 YOUR CUSTOM DATA - Any key-value pairs you want
            originalName: file.name,
            uploadedAt: new Date().toISOString(),
            uploadedBy: 'user-123', // User ID
            fileSize: file.size.toString(),
            imageWidth: '1920', // If you know dimensions
            imageHeight: '1080',
            category: 'profile-photos',
            processed: 'false', // Processing status
        }
    });

    if (!result) {
        throw new Error('Upload failed');
    }

    return {
        key,
        url: `https://your-domain.com/${key}`, // Update with your R2 domain
        filename: file.name
    };
}