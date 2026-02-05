import { NextResponse } from 'next/server';

export interface FBPageData {
    id: string;
    name: string;
    username?: string;
    picture?: {
        data: {
            url: string;
        };
    };
    followers_count?: number;
    about?: string;
}

export interface FBAccount {
    id: string;
    name: string;
    username: string;
    profilePic: string;
    followers: number;
    description: string;
    isActive: boolean;
    tokenIndex?: number; // Track which token this page belongs to
    accessToken?: string; // Store the specific page access token
}

interface FetchPagesResult {
    pages: FBAccount[];
    error?: string;
}

async function fetchFacebookPages(accessToken: string): Promise<FetchPagesResult> {
    try {
        const fields = 'id,name,username,picture,followers_count,about,category';

        // 1. Try to fetch /me to check if it's a Page token directly
        const meUrl = `https://graph.facebook.com/v18.0/me?fields=${fields}&access_token=${accessToken}`;
        const meResponse = await fetch(meUrl);
        const meData = await meResponse.json();

        if (meResponse.ok) {
            // A Page token /me response will usually have category or followers_count
            const isLikelyPage = !!(meData.id && (meData.category || 'followers_count' in meData || 'about' in meData));

            if (isLikelyPage) {
                console.log('Successfully identified as a Page Access Token for:', meData.name);
                return {
                    pages: [{
                        id: meData.id,
                        name: meData.name,
                        username: meData.username || meData.id,
                        profilePic: meData.picture?.data?.url || '',
                        followers: meData.followers_count || 0,
                        description: meData.about || meData.category || 'Facebook Page',
                        isActive: true,
                        accessToken: accessToken
                    }]
                };
            }
        }

        // 2. Try /me/accounts (User token logic)
        const accountsUrl = `https://graph.facebook.com/v18.0/me/accounts?fields=${fields},access_token&access_token=${accessToken}`;
        const accResponse = await fetch(accountsUrl);
        const accData = await accResponse.json();

        if (accResponse.ok) {
            if (accData.data && Array.isArray(accData.data)) {
                console.log(`Found ${accData.data.length} pages via User token.`);
                const pages = accData.data.map((page: any) => ({
                    id: page.id,
                    name: page.name,
                    username: page.username || page.id,
                    profilePic: page.picture?.data?.url || '',
                    followers: page.followers_count || 0,
                    description: page.about || page.category || 'Facebook Page',
                    isActive: true,
                    accessToken: page.access_token
                }));
                return { pages };
            }
        }

        // 3. Fallback: If /me/accounts failed because it's a Page node (#100)
        // but our /me check was successful, we use that data.
        if (meResponse.ok && accData.error?.code === 100 && accData.error?.message?.includes('node type (Page)')) {
            console.log('Fallback identification as a Page Access Token for:', meData.name);
            return {
                pages: [{
                    id: meData.id,
                    name: meData.name,
                    username: meData.username || meData.id,
                    profilePic: meData.picture?.data?.url || '',
                    followers: meData.followers_count || 0,
                    description: meData.about || meData.category || 'Facebook Page',
                    isActive: true,
                    accessToken: accessToken
                }]
            };
        }

        // If all failed, return a combined error message
        const error = accData.error?.message || meData.error?.message || 'Invalid or expired token';
        return { pages: [], error };
    } catch (error) {
        console.error('Critical error in fetchFacebookPages:', error);
        return { pages: [], error: error instanceof Error ? error.message : 'Unknown connection error' };
    }
}

export async function GET() {
    try {
        const user1Token = process.env.FB_USER1_ACCESS_TOKEN;
        const user1Page1Token = process.env.FB_USER1_PAGE1_ACCESS_TOKEN;
        const user1Page2Token = process.env.FB_USER1_PAGE2_ACCESS_TOKEN;
        const user2Token = process.env.FB_USER2_ACCESS_TOKEN;
        const user2Page1Token = process.env.FB_USER2_PAGE1_ACCESS_TOKEN;

        const tokenDefinitions = [
            { name: 'FB_USER1_ACCESS_TOKEN', token: user1Token },
            { name: 'FB_USER1_PAGE1_ACCESS_TOKEN', token: user1Page1Token },
            { name: 'FB_USER1_PAGE2_ACCESS_TOKEN', token: user1Page2Token },
            { name: 'FB_USER2_ACCESS_TOKEN', token: user2Token },
            { name: 'FB_USER2_PAGE1_ACCESS_TOKEN', token: user2Page1Token }
        ];

        const validTokens = tokenDefinitions.filter(td => !!td.token);

        if (validTokens.length === 0) {
            return NextResponse.json(
                { error: 'No Facebook access tokens configured in .env.local' },
                { status: 500 }
            );
        }

        const errors: string[] = [];
        const results = await Promise.all(
            validTokens.map(async (td, index) => {
                const result = await fetchFacebookPages(td.token!);
                if (result.error) {
                    errors.push(`${td.name}: ${result.error}`);
                }
                return result.pages.map(page => ({
                    ...page,
                    tokenIndex: index
                }));
            })
        );

        const allPages = results.flat();
        const uniquePagesMap = new Map();
        allPages.forEach(page => {
            uniquePagesMap.set(page.id, page);
        });

        const uniquePages = Array.from(uniquePagesMap.values());

        // TEMP: Only show Sep-dev page while other pages are being fixed
        const filteredPages = uniquePages.filter(page => page.id === '1007107205809855');

        if (filteredPages.length === 0) {
            return NextResponse.json(
                {
                    error: 'No Facebook pages found. Please check your tokens.',
                    details: errors
                },
                { status: 404 }
            );
        }

        return NextResponse.json(filteredPages);
    } catch (error) {
        console.error('Error in fb-pages API route:', error);
        return NextResponse.json(
            { error: 'Failed to fetch Facebook pages' },
            { status: 500 }
        );
    }
}
