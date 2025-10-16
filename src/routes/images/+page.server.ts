
import type { PageServerLoad } from "./$types";

interface ListedObjects {
    objects: Array<R2Object>;
    cursor?: string | null;
    hasMore?: boolean;
}

export const load: PageServerLoad = async ({ fetch }: { fetch: typeof window.fetch }) => {
    const bucketList = await fetch('/api/images');
    const data:ListedObjects = await bucketList.json();
    console.log("bucketList:", data);
    return {
        listedObjects: data 
    }
}