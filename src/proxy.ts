import { NextResponse } from 'next/server';
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// Next 16 renamed middleware.ts to proxy.ts. Sign-in protection only:
// the role comes from our backend (GET /me), so it cannot be checked here.
// /ui-kit is a dev-only preview (the page itself 404s in production).
const isAuthRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);
const isPublicRoute = createRouteMatcher(['/ui-kit']);

export default clerkMiddleware(async (auth, req) => {
  if (isAuthRoute(req)) {
    // Already signed in: skip the auth screens.
    const { userId } = await auth();
    if (userId) return NextResponse.redirect(new URL('/', req.url));
    return;
  }
  if (!isPublicRoute(req)) await auth.protect();
});

export const config = {
  matcher: [
    // Skip Next internals and static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
  ],
};
