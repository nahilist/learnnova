import { createNeonAuth } from "@neondatabase/auth/next/server";

type NeonAuthServer = ReturnType<typeof createNeonAuth>;

let _auth: NeonAuthServer | null = null;

/** Lazily initializes Neon Auth so build-time static analysis does not require runtime secrets. */
export function getAuth(): NeonAuthServer {
  if (!_auth) {
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    const secret = process.env.NEON_AUTH_COOKIE_SECRET;
    if (!baseUrl) {
      throw new Error("NEON_AUTH_BASE_URL environment variable is not set.");
    }
    if (!secret || secret.length < 32) {
      throw new Error("NEON_AUTH_COOKIE_SECRET must be set and at least 32 characters.");
    }
    _auth = createNeonAuth({
      baseUrl,
      cookies: { secret },
    });
  }
  return _auth;
}

export const auth = new Proxy({} as NeonAuthServer, {
  get(_target, prop, receiver) {
    const instance = getAuth();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

