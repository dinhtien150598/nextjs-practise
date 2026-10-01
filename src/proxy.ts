import { NextResponse, type NextRequest } from 'next/server';

/**
 * Next.js 16 proxy (ex-middleware.ts — the old name still works but is
 * deprecated; runs on the Node.js runtime only, no Edge).
 *
 * This is the CHEAP outer gate: cookie PRESENCE check only — no signature
 * verification, no DB. A forged cookie passes the proxy but fails the real
 * session lookup in src/app/(dashboard)/layout.tsx (requireUser). The proxy
 * just saves a render round-trip for obviously-signed-out visitors.
 */
const SESSION_COOKIES = [
  'better-auth.session_token', // dev (no __Secure- prefix over http)
  '__Secure-better-auth.session_token', // production https
];

export function proxy(request: NextRequest) {
  const hasSession = SESSION_COOKIES.some((name) =>
    Boolean(request.cookies.get(name)?.value),
  );

  if (!hasSession) {
    const signIn = new URL('/sign-in', request.url);
    signIn.searchParams.set('redirect', request.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }

  return NextResponse.next();
}

export const config = {
  // Dashboard pages only — auth pages must stay reachable when signed out.
  matcher: ['/dashboard/:path*'],
};
