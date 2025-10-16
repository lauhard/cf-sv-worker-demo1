import type { RequestHandler } from '@sveltejs/kit';
import { PRIVATE_PRODUCT_API } from '$env/static/private';
import { CFCacheResponse, CFR2 } from '$lib/cloudflare-helper';
import { jsonResponse } from '$lib/helper';

const URL = PRIVATE_PRODUCT_API;
export const GET: RequestHandler = async ({request, platform }) => {
    // const cache = platform?.caches.default;
    // console.log("platform: ", platform);
    // console.log("cf: ", platform?.cf);
    // console.log("env.ASSETS: ", platform?.env.ASSETS);
    // Create a new Request object with the desired URL and same options as the original request
    //console.log("env",platform?.env);
 
    // console.log("geolocation: ", platform?.cf?.latitude, platform?.cf?.longitude);
    // console.log("cf: ", platform?.cf);
    let response=null
    let fromCache = false;
    if(!URL) {
        return jsonResponse({ error: "No URL configured" }, 500 );
    }

    if(platform ) {

//        const cfR2 = new CFR2(platform);
//        const bucketNames = cfR2.getBucketNames('demo');
//
//        console.log("bucketNames", bucketNames);
//        if(bucketNames && bucketNames[0]) {
//            const bucket = cfR2.getBucket(`${bucketNames[0]}`);
//            if (bucket) {
//                const obj =  await bucket.get('demo.jpg');
//                console.log("obj from bucket: ", obj);
//            }
//            else {
//                console.log("No object found in bucket");
//            }
//
//        } else {
//            console.log("No bucket names found");
//        }
    
        const cfCacheResponse = new CFCacheResponse(platform);
        response = await cfCacheResponse.getFromCache(request);
        if(!response) {
            fromCache = false;
            response = await cfCacheResponse.fetchAndCache(URL, { 'Cache-Control': 'public, max-age=10' });
        }
        else {
            fromCache = true;
        }
    }

    if (!response) {
        return jsonResponse({ error: "No response from cache" }, 500 );
    }

    return new Response(response.body, {
        headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'public, max-age=10',
            'X-From-Cache': fromCache.toString(),
        }
    });
}