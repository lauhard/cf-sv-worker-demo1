import type { RequestHandler } from '@sveltejs/kit';
import { PRIVATE_PRODUCT_API } from '$env/static/private';
import { jsonResponse } from '$lib/helper';
import { CFCacheResponse, CFR2 } from '$lib/cloudflare-helper';

const URL = PRIVATE_PRODUCT_API;
export const PUT: RequestHandler = async ({request, platform }) => {
    // const cache = platform?.caches.default;
    // console.log("platform: ", platform);
    // console.log("cf: ", platform?.cf);
    // console.log("env.ASSETS: ", platform?.env.ASSETS);
    // Create a new Request object with the desired URL and same options as the original request
    console.log("env in image api",platform?.env);

    // we need the image to upload
    const formData = await request.formData();
    const image = formData.get('image') as File;
    //what datatype do we need to upload to R2
    //filestream Uint8Array??
    console.log("formData:", formData);
    console.log("image:", image);
   

    if(platform && image ) {
         // we need array buffer because it is a direct representation of the file's binary data in memory
        // it is efficient because it avoids extra encoding/decoding steps
        // it is flexible because it can represent any file type
        // it is compatible with R2 which accepts ArrayBuffer or ReadableStream
        const arrayBuffer = await image.arrayBuffer();

        //uint8Array is useful for manipulating binary data at the byte level
        //but it is not necessary for uploading to R2
        //you can upload the ArrayBuffer directly

        //const uint8Array = new Uint8Array(arrayBuffer);

        const cfR2 = new CFR2(platform);
        const bucket = cfR2.getBucket('demo');
        const key = cfR2.createUniqueKey(image);
        const resource = await bucket?.put(key, arrayBuffer, {
            httpMetadata: cfR2.setHttpMetadata(image),
            customMetadata: cfR2.setCustomMetadata(image)
        });
        console.log("resource:", resource);

const ckey = new Request('http://workers.alau.at/api/images', { method: 'GET' });
await platform?.caches.default.delete(ckey); // purges only in this colo
    } else {
        const error = !platform ? "No platform provided" : "No image provided";
        return jsonResponse({ error: error }, 400 );
    }


    return jsonResponse({ success: `Image ${image.name} uploaded successfully` }, 200 );
    

}

export const GET: RequestHandler = async ({ request, platform }) => {
    // const cache = platform?.caches.default;
    // console.log("platform: ", platform);
    
    console.log("list bucket data");
    if(!platform) { 
       
        return jsonResponse({ error: "No platform provided" }, 500 );
    }
    let cache = platform?.caches.default;
        // Construct the cache key from the cache URL
    let cacheKey = new Request(request.url, request);
    console.log("cacheKey: ", cacheKey);
    let response = await cache?.match(cacheKey) || null;
   
    let fromCache = true;
    if(response)  {
        console.log("Response from cache: ", response);
        return response;
    }else{
        console.log("No response from cache");
    }
    
    fromCache = false;
    const cfR2 = new CFR2(platform);
    const bucketList = await cfR2.listBucketData('demo', { limit: 30, include: ['customMetadata'] });
    const res = new Response(JSON.stringify(bucketList), {
        headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
            'X-From-Cache': fromCache.toString(),
        }
    });
await cache.put(cacheKey, res.clone());
    return res;
        
}




