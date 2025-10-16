// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
        interface Platform {
            env: Env
            cf: CfProperties
            ctx: ExecutionContext
            caches: { default: Cache  } & CacheStorage
        }
        interface Session {}
        // interface Locals {}
        // interface Error {}
        // interface Stuff {}
    }
}

export {Platform};