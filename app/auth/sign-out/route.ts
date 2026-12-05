import { cookies } from "next/headers";
import { privateResponseHeaders } from "@/lib/auth/private-response";

export function POST(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  const origin = request.headers.get("origin");
  const sameOrigin = fetchSite === "same-origin"
    || (!fetchSite && origin === new URL(request.url).origin);
  if (!sameOrigin) {
    return new Response(null, { status: 403, headers: privateResponseHeaders });
  }

  const jar = cookies();
  for (const { name } of jar.getAll()) {
    if (/^sb-[\w-]+-auth-token(?:-code-verifier)?(?:\.\d+)?$/.test(name)) jar.delete(name);
  }
  return new Response(null, { status: 204, headers: privateResponseHeaders });
}
