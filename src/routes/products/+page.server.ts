export const load = async ({ fetch }: { fetch: typeof window.fetch }) => {
    const response = await fetch('/api/products');
    const products = await response.json();
    const cacheStatus = response.headers.get('X-From-Cache');
    // get header example
    console.log('X-From-Cache:', cacheStatus);
    return {
        products: products,
        cacheStatus: cacheStatus
    };
};