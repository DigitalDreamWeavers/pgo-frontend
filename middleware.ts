import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware for handling authentication and routing.
 * It checks for the 'token' cookie to determine if a user is authenticated.
 */
export function middleware(request: NextRequest) {
    const token = request.cookies.get('token')?.value;
    const { pathname } = request.nextUrl;

    // 1. Define sets of routes
    const isAuthPage = pathname.startsWith('/signin') || pathname.startsWith('/signup');
    const isProtectedPage = pathname.startsWith('/dashboard') || pathname.startsWith('/profile'); // Add other private routes as needed

    // 2. Logic for root path '/'
    if (pathname === '/') {
        if (token) {
            return NextResponse.redirect(new URL('/dashboard', request.url));
        } else {
            return NextResponse.redirect(new URL('/signin', request.url));
        }
    }

    // 3. If the user is on an auth page (/signin or /signup) but is already authenticated
    if (isAuthPage && token) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // 4. If the user is trying to access a protected page but is NOT authenticated
    if (isProtectedPage && !token) {
        // We can also store the intended destination in searchParams if we want to redirect back after login
        const signinUrl = new URL('/signin', request.url);
        // signinUrl.searchParams.set('callbackUrl', pathname); 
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
