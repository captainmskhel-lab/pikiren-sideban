import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PREFIXES = ["/login", "/auth"];

function isPublic(pathname: string) {
  return PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const url = request.nextUrl;
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If env is missing, the app can't authenticate. Don't crash — let
  // public routes through, redirect protected routes to /login with a flag.
  if (!SUPABASE_URL || !SUPABASE_ANON) {
    if (isPublic(url.pathname)) return response;
    const redirect = url.clone();
    redirect.pathname = "/login";
    redirect.searchParams.set("missing_env", "1");
    return NextResponse.redirect(redirect);
  }

  try {
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON, {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: "", ...options });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value: "", ...options });
        }
      }
    });

    const { data: { user } } = await supabase.auth.getUser();

    if (!user && !isPublic(url.pathname)) {
      const redirect = url.clone();
      redirect.pathname = "/login";
      return NextResponse.redirect(redirect);
    }

    if (user && url.pathname === "/login") {
      const redirect = url.clone();
      redirect.pathname = "/";
      return NextResponse.redirect(redirect);
    }

    return response;
  } catch (err) {
    // Never let middleware crash — that masquerades as a 404 in dev.
    // Log + fail open on public routes, redirect to /login on protected routes.
    console.error("[middleware] auth check failed:", err);
    if (isPublic(url.pathname)) return response;
    const redirect = url.clone();
    redirect.pathname = "/login";
    redirect.searchParams.set("auth_error", "1");
    return NextResponse.redirect(redirect);
  }
}
