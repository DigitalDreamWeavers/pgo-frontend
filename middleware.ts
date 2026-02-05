import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware for handling authentication and routing.
 * It checks for the 'token' cookie to determine if a user is authenticated.
 */
export function middleware(request: NextRequest) {
    const token = request.cookies.get('auth_token')?.value;
    const { pathname } = request.nextUrl;

    // 1. Define sets of routes
    const isAuthPage = pathname === '/' || pathname.startsWith('/signin') || pathname.startsWith('/signup');
    const isProtectedPage = pathname.startsWith('/dashboard') || pathname.startsWith('/profile'); // Add other private routes as needed

    // 3. If the user is on an auth page but is already authenticated
    if (isAuthPage && token) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // 4. If the user is trying to access a protected page or the root but is NOT authenticated
    if ((isProtectedPage || pathname === '/') && !token) {
        const signinUrl = new URL(process.env.NEXT_PUBLIC_SIGNIN_URL || 'https://signin.tarlac.ph/login');

        // Pass the current URL as the redirect_uri (default to dashboard)
        const finalPath = pathname === '/' ? '/dashboard' : pathname;
        const redirectUri = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + finalPath;
        signinUrl.searchParams.set('redirect_uri', redirectUri);

        return NextResponse.redirect(signinUrl);
    }

    return NextResponse.next();
}

/**
 * Matcher configuration for the middleware.
 * It will run on all routes except for:
 * - api routes
 * - static files (_next/static, _next/image)
 * - public assets (favicon.ico, manifest.json, etc.)
 * - common image formats
 */
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (images, icons, etc.)
         */
        '/((?!api|_next/static|_next/image|favicon.ico|manifest.json|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)',
    ],
};
