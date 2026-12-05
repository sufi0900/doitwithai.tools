import { createRemoteJWKSet, customFetch, jwtVerify } from "jose";

export function readAccessConfig(env) {
  const { ADMIN_HOST, ACCESS_TEAM_URL, ACCESS_AUDIENCE, ACCESS_OWNER_EMAIL } = env;
  if (
    !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(ADMIN_HOST ?? "") ||
    !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(ACCESS_TEAM_URL ?? "") ||
    !/^[a-f0-9]{64}$/i.test(ACCESS_AUDIENCE ?? "") ||
    !/^[^\s@]+@[^\s@]+$/.test(ACCESS_OWNER_EMAIL ?? "")
  ) return null;

  return {
    origin: "https://" + ADMIN_HOST,
    issuer: ACCESS_TEAM_URL,
    audience: ACCESS_AUDIENCE,
    ownerEmail: ACCESS_OWNER_EMAIL.toLowerCase(),
  };
}

export function createAccessVerifier(fetchKeys = globalThis.fetch) {
  let keyIssuer;
  let keys;

  return async function verifyOwner(request, config) {
    const token = request.headers.get("Cf-Access-Jwt-Assertion");
    if (!token || token.length > 8192) return false;

    try {
      if (keyIssuer !== config.issuer) {
        keys = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", config.issuer), {
          [customFetch]: (url, init) => fetchKeys(url, init),
          timeoutDuration: 3000,
        });
        keyIssuer = config.issuer;
      }
      const { payload } = await jwtVerify(token, keys, {
        issuer: config.issuer,
        audience: config.audience,
        algorithms: ["RS256"],
        requiredClaims: ["exp", "email", "sub"],
      });

      return payload.type === "app"
        && typeof payload.sub === "string" && payload.sub.length > 0
        && typeof payload.email === "string"
        && payload.email.toLowerCase() === config.ownerEmail;
    } catch {
      return false;
    }
  };
}
