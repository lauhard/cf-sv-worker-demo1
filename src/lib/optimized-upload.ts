// Optimized image upload with comprehensive metadata
export async function uploadImageWithMetadata(
    file: File, 
    platform: Readonly<App.Platform>,
    userId: string,
    category: string = 'general'
) {
    const bucket = platform.env.demo as R2Bucket;
    
    // Generate unique key
    const timestamp = Date.now();
    const randomId = crypto.randomUUID().substring(0, 8);
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const key = `${category}/${timestamp}-${randomId}.${extension}`;
    
    const arrayBuffer = await file.arrayBuffer();
    
    // Comprehensive metadata setup
    const result = await bucket.put(key, arrayBuffer, {
        httpMetadata: {
            // Essential for proper browser handling
            contentType: file.type,
            
            // Aggressive caching for images (1 year)
            cacheControl: 'public, max-age=31536000, immutable',
            
            // Inline display (not download)
            contentDisposition: `inline; filename="${file.name}"`,
        },
        
        customMetadata: {
            // Identity & tracking
            originalName: file.name,
            uploadedBy: userId,
            uploadedAt: new Date().toISOString(),
            
            // File properties
            fileSize: file.size.toString(),
            mimeType: file.type,
            
            // Organization
            category: category,
            
            // Processing status
            processed: 'false',
            thumbnailGenerated: 'false',
            
            // Optional: Extract EXIF data here if needed
            // gpsData: 'removed-for-privacy',
        }
    });
    
    return {
        key,
        url: `https://your-r2-domain.com/${key}`,
        size: file.size,
        type: file.type,
        etag: result?.etag
    };
}