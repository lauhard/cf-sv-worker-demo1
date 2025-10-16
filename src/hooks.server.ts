

import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
    const url = event.request.url;
    const response = await resolve(event);
    
    if(url.includes('/api/')) {
       // console.log("Request xxxxxxxx: ", event.request.headers);
     //   console.log("Response xxxxxxxx: ", response.headers);
    }
    return response;
}
