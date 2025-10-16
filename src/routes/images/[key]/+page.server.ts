import { CFR2 } from "$lib/cloudflare-helper";
import type { PageServerLoad } from "./$types";
import { jsonResponse } from "$lib/helper";
import { url } from "inspector/promises";

export const load: PageServerLoad = async (event) => {
    const { platform } = event;
    if (!platform) {
        return { success: false, error: 'No platform provided' };
    }
    const cfR2 = new CFR2(platform);
    const bucket = cfR2.getBucket('demo');
    const key = event.params.key;
    console.log("key:", key);

    //fetch from api/images/[key]

    if (!bucket) {
        return {};
    }
    try {
        const object = await bucket.get(key);
        if (!object) {
            return jsonResponse({ success: false, error: 'No object found' }, 404 );
        }
        // page.serverts cannot return non-serializable data like Blob or Headers

        console.log("object:", object);
        return {
            success: true,
        };
        
    }
    catch (error) {
        console.error("Error fetching object:", error);
        return {}
    }
}