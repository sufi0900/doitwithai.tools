import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

export function requireWriterAccount(handler: (request: NextRequest, userId: string) => Promise<Response>) {
  return async (request: NextRequest) => {
    const token = request.headers.get("authorization")?.match(/^Bearer ([\w.-]{1,8192})$/i)?.[1];
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (token && url && key) {
      try {
        const client = createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) }) },
        });
        const { data, error } = await client.auth.getUser(token);
        if (!error && data.user && !data.user.is_anonymous) return handler(request, data.user.id);
      } catch {
        return NextResponse.json({ error: "Account verification is unavailable. Please try again." }, { status: 503 });
      }
    }
    return NextResponse.json({ error: "Sign in with Google to continue writing." }, { status: 401 });
  };
}
