interface R2BucketInfo {
    name: string
}

interface BucketOptions {
    limit?: number;
    include: string[];
}

export class CFCacheResponse {
    private platform: Readonly<App.Platform>;
    private cache: Cache | null = null;
    private response: Response | null = null;
    private cacheKey: Request | null = null;

    constructor(platform: Readonly<App.Platform>) {
        this.platform = platform;
        this.cache = platform.caches.default;
    }
    //check if value is in cache
    async getFromCache(request: Request) {
        const cacheUrl = new URL(request.url);
        // Construct the cache key from the cache URL
        this.cacheKey = new Request(cacheUrl.toString(), request);
        console.log("cacheKey: ", this.cacheKey);
        this.response = await this.cache?.match(this.cacheKey) || null;
        return this.response;
    }
    //fetch from origin server and cache it
    async fetchAndCache(request: Request | string, args: Record<string, string> = {}) {
        this.response = await fetch(request);
        if (this.response && this.response.status === 200) {
             this.response = new Response( this.response.body, this.response);
            //set cache control headers
            for (const [key, value] of Object.entries(args)) {
                this.response.headers.set(key, value);
            }
           
            //put the response in the cache
            if(this.cacheKey && this.cache) {
                this.platform.ctx.waitUntil(this.cache.put(this.cacheKey, this.response.clone()));
            }
        }
        return this.response;
    }
}

export class CFGeoLocation {
    private platform: Readonly<App.Platform>;
    constructor(platform: Readonly<App.Platform>) {
        this.platform = platform;
    }
    getLocation() {
        return {
            Geolocation: {
                latitude: this.platform?.cf?.latitude || null,
                longitude: this.platform?.cf?.longitude || null,
            },
            Location: {
                postalCode: this.platform?.cf?.postalCode || null,
                city: this.platform?.cf?.city || null,
                region: this.platform?.cf?.region || null,
                country: this.platform?.cf?.country || null,
                continent: this.platform?.cf?.continent || null,
            }
        }
    }
    getCoordinates() {
        return {
            latitude: this.platform?.cf?.latitude || null,
            longitude: this.platform?.cf?.longitude || null,
        }
    }
    getCountry() {
        return this.platform?.cf?.country || null;
    }
    getCity() {
        return this.platform?.cf?.city || null;
    }
    getRegion() {
        return this.platform?.cf?.region || null;
    }
    getContinent() {
        return this.platform?.cf?.continent || null;
    }
    getTimezone() {
        return this.platform?.cf?.timezone || null;
    }
    getASN() {
        return this.platform?.cf?.asn || null;
    }
    getColo() {
        return this.platform?.cf?.colo || null;
    }   
    getPostalCode() {
        return this.platform?.cf?.postalCode || null;
    }
}

export class CFR2{
   
    private platform: Readonly<App.Platform>;
    private env:any|null;
    private R2Bucket: R2Bucket|null = null;
    constructor(platform: Readonly<App.Platform>) {
        this.platform = platform;
        this.env = platform?.env || null;
    }
    
    getBucket (bucketName: string) {
        if(this.env !== null) {
            return this.env[bucketName] || null;
        }
        return null;
    }

    hasBucket(bucketName: string): boolean {
        return this.env !== null && this.env[bucketName] !== undefined;
    } 
  
    getBucketNames() {
        const bucketNames: R2BucketInfo[] = [];
        if(this.env !== null) {
            for (const [key, value ] of Object.entries(this.env)) {
                if((value as any).toString().includes('R2Bucket')) 
                    bucketNames.push({ name: key.toString() });
            }
        }
        return bucketNames;
    }

    getBucketData(bucket: string, key:string) {
        this.R2Bucket = this.getBucket(bucket);
        if(this.R2Bucket) {
            return this.R2Bucket.get(key);
        }
    }

    setMedata(R2Object: R2ObjectBody|null, headers: Record<string, string>) {
        const _headers = new Headers();
        R2Object?.writeHttpMetadata(_headers);
        for (const [key, value] of Object.entries(headers)) {
            _headers.set(key, value);   
        }
        return _headers;
    }

    createUniqueKey(file: File, useFileName=true) {
        // Generate unique key
        const timestamp = Date.now();
        const extension = file.name.split('.').pop() || 'jpg';
        const name = file.name.split('.').slice(0, -1).join('.');
        let keyPart = name;
        if(!useFileName) {
            keyPart = crypto.randomUUID().substring(0, 8);
        }
        const key = `${timestamp}-${keyPart}.${extension}`;
        return key;
    }

    setHttpMetadata(file: File, cacheControl?: string , contentDisposition?: string, contentLanguage?: string , contentEncoding?: string ) {
        return {
            'Content-Type': file.type,
            'Cache-Control': cacheControl || 'public, max-age=31536000, immutable',
            'Content-Disposition': contentDisposition || `inline; filename="${file.name}"`,
            'Content-Language': contentLanguage || 'en-US',
            'Content-Encoding': contentEncoding || 'gzip'
        };
    }

    setCustomMetadata(file: File, userId?: string, category?: string, processed?: string, thumbnailGenerated?: string) {
        return {
            'originalName': file.name,
            'uploadedBy': userId || 'anonymous',
            'uploadedAt': new Date().toISOString(),
            'fileSize': file.size.toString(),
            'mimeType': file.type,
            'category': category || 'general',
            'processed': processed || 'false',
            'thumbnailGenerated': thumbnailGenerated || 'false',
        };
    }

    async listBucketData(name: string, options: BucketOptions) {
        const bucket = this.getBucket(name);
        if(bucket) {
            const listed = await bucket.list(options);
            let truncated = listed.truncated;
            let cursor = truncated ? listed.cursor : undefined;
            while(truncated) {
                const next = await bucket.list({ ...options, cursor });
                listed.objects.push(...next.objects);
                truncated = next.truncated;
                cursor = truncated ? next.cursor : undefined;
            }
            return {
                objects: listed.objects,
                cursor:  listed.cursor || null,
                hasMore: listed.truncated || false
            }
        } else {
            return {
                objects: [],
                cursor: null,
                hasMore: false
            };
        }
    }
    
}