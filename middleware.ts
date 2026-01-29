import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    // Get the token from the cookies
    const token = request.cookies.get('token')?.value

    // Define paths to ignore (public paths) - mainly for assets, api, etc but 
    // the matcher config below handles most of this.
    // We specifically want to check authentication for /dashboard

    const isDashboardPath = request.nextUrl.pathname.startsWith('/dashboard')
    const isSignInPath = request.nextUrl.pathname === '/signin' || request.nextUrl.pathname === '/'

    // 1. If trying to access dashboard without token -> transform to /signin
    if (isDashboardPath && !token) {
        const url = request.nextUrl.clone()
        url.pathname = '/signin'
        return NextResponse.redirect(url)
    }

    // 2. If trying to access signin/home WITH token -> redirect to /dashboard
    if (isSignInPath && token) {
        const url = request.nextUrl.clone()
        url.pathname = '/dashboard'
        return NextResponse.redirect(url)
    }

    return NextResponse.next()
}

// Configure the paths that this middleware should run on
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - files with extensions (e.g. .svg, .png, .jpg, .jpeg, .gif, .webp)
         */
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
