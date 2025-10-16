export const sanitizeHeader = (stream:Response, whitelist: string[]) => {
    console.log("stream.headers: ", stream.headers);
    let newHeaders = new Headers();
    for (const [key, value] of stream.headers) {
        console.log(`${key}: ${value}`);
        if (whitelist.includes(key)) {
            newHeaders.append(key, value);
        }
    }
    return newHeaders;
}

export const jsonResponse = (data: any, status = 200, headers: HeadersInit = {}) => {
    return new Response(JSON.stringify(data), {
        status: status,
        headers: {
            'Content-Type': 'application/json',
            ...headers
        }
    });
}