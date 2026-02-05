import { NextResponse } from 'next/server';

async function resolvePageInfoFromToken(token: string): Promise<{ pageId?: string; pageName?: string; source?: string }> {
    try {
        const debugUrl = `https://graph.facebook.com/v18.0/debug_token?input_token=${token}&access_token=${token}`;
        const debugResponse = await fetch(debugUrl);
        const debugData = await debugResponse.json();

        if (debugResponse.ok && debugData?.data) {
            const pageId = debugData.data.profile_id || debugData.data.page_id || debugData.data.id;
            if (pageId) {
                return {
                    pageId,
                    pageName: debugData.data.profile_name,
                    source: 'debug_token'
                };
            }
        }
    } catch (error) {
        console.error('Error resolving page via debug_token:', error);
    }

    try {
        const meUrl = `https://graph.facebook.com/v18.0/me?fields=id,name&access_token=${token}`;
        const meResponse = await fetch(meUrl);
        const meData = await meResponse.json();

        if (meResponse.ok && meData?.id) {
            return {
                pageId: meData.id,
                pageName: meData.name,
                source: 'me'
            };
        }
    } catch (error) {
        console.error('Error resolving page via /me:', error);
    }

    return {};
}

export async function GET(
    request: Request,
    context: { params: any }
) {
    try {
        const { accountId } = await context.params;

        if (!accountId) {
            console.error('No accountId provided');
            return NextResponse.json(
                { error: 'Account ID is required' },
                { status: 400 }
            );
        }

        // Get tokenIndex from query parameters (passed from frontend)
        const { searchParams } = new URL(request.url);
        const tokenIndexStr = searchParams.get('tokenIndex');

        // Get PAGE access tokens from server-side environment variables
        // Note: Only PAGE tokens can be used for messaging, not USER tokens
        const user1Page1Token = process.env.FB_USER1_PAGE1_ACCESS_TOKEN;
        const user1Page2Token = process.env.FB_USER1_PAGE2_ACCESS_TOKEN;
        const user2Page1Token = process.env.FB_USER2_PAGE1_ACCESS_TOKEN;

        // Collect all valid PAGE tokens
        const pageTokens = [
            user1Page1Token,
            user1Page2Token,
            user2Page1Token
        ].filter((token): token is string => !!token);

        if (pageTokens.length === 0) {
            console.error('No Facebook PAGE access tokens configured');
            return NextResponse.json(
                { error: 'No Facebook PAGE access tokens configured. Please add FB_USER*_PAGE*_ACCESS_TOKEN to your .env file' },
                { status: 500 }
            );
        }

        // Find the correct token for this specific page
        let correctToken: string | null = null;

        console.log(`Looking for token for page ${accountId}...`);
        for (const token of pageTokens) {
            try {
                const resolved = await resolvePageInfoFromToken(token);
                if (resolved.pageId) {
                    console.log(`Checked token via ${resolved.source}, got page ID: ${resolved.pageId}, looking for: ${accountId}`);
                }

                if (resolved.pageId === accountId) {
                    correctToken = token;
                    console.log(`✓ Found correct PAGE token for page ${accountId} (${resolved.pageName || 'Unknown'})`);
                    break;
                }
            } catch (err) {
                console.error('Error checking token:', err);
                continue;
            }
        }

        if (!correctToken) {
            console.error(`❌ No matching PAGE token found for page ${accountId}`);
            return NextResponse.json(
                { error: `No access token found for this page. Please ensure you have a Page Access Token configured for page ID ${accountId}` },
                { status: 404 }
            );
        }

        const tokensToTry = [correctToken];

        let lastError: any = null;

        console.log(`Fetching conversations for page ${accountId} with correct PAGE token`);

        try {
            // 1. Fetch conversations first
            const convFields = 'id,participants,snippet,updated_time,unread_count';
            const url = `https://graph.facebook.com/v18.0/${accountId}/conversations?platform=messenger&fields=${convFields}&access_token=${correctToken}`;

            console.log(`Fetching conversations for page ${accountId}`);
            const response = await fetch(url);
            const data = await response.json();

            if (data.error) {
                console.error('Facebook API error:', {
                    code: data.error.code,
                    type: data.error.type,
                    message: data.error.message
                });
                lastError = data.error;

                if (data.error.code === 190) {
                    console.error('OAuth Error (#190): This requires a Page Access Token with pages_messaging permission');
                }

                throw new Error(data.error.message || 'Facebook API error');
            }

            if (!response.ok) {
                console.error(`Facebook API HTTP error: ${response.status}`, data);
                lastError = data;
                throw new Error(`HTTP ${response.status}: ${data.error?.message || 'Unknown error'}`);
            }

            if (!data.data || !Array.isArray(data.data)) {
                console.log('No conversations found for this page (empty response)');
                return NextResponse.json([]);
            }

            // 2. Collect unique participant IDs to fetch their avatars in one batch
            const participantIds = new Set<string>();
            data.data.forEach((conv: any) => {
                conv.participants?.data?.forEach((p: any) => {
                    if (p.id !== accountId) {
                        participantIds.add(p.id);
                    }
                });
            });

            // 3. Batch fetch avatars if there are participants
            const avatarMap = new Map<string, string>();
            if (participantIds.size > 0) {
                try {
                    const idsString = Array.from(participantIds).join(',');
                    console.log(`Batch fetching avatars for ${participantIds.size} participants: ${idsString}`);
                    const userFields = 'id,name,profile_pic,picture.type(large)';
                    const userUrl = `https://graph.facebook.com/v18.0/?ids=${idsString}&fields=${userFields}&access_token=${correctToken}`;

                    const userResponse = await fetch(userUrl);
                    const userData = await userResponse.json();

                    if (!userResponse.ok) {
                        console.error('Batch avatar fetch failed:', userData.error?.message || 'Unknown error');
                    } else {
                        console.log(`Batch response keys: ${Object.keys(userData).join(', ')}`);
                        Object.keys(userData).forEach(id => {
                            const user = userData[id];
                            // Try profile_pic first (Messenger specific), then picture object (Graph API standard)
                            const pic = user.profile_pic || user.picture?.data?.url || '';
                            if (!pic) {
                                console.log(`[DEBUG] No picture field found in FB response for user ${id}. Available fields: ${Object.keys(user).join(', ')}`);
                            } else {
                                console.log(`[DEBUG] Found picture for user ${id}: ${pic.substring(0, 50)}...`);
                            }
                            avatarMap.set(id, pic);
                        });
                    }
                } catch (error) {
                    console.error('Error in batch avatar fetch:', error);
                }
            }

            // 4. Transform Facebook API response to our format using the avatarMap
            const conversations = data.data.map((conv: any) => {
                const participants = conv.participants?.data || [];
                const otherParticipant = participants.find(
                    (p: any) => p.id !== accountId
                );

                const participantId = otherParticipant?.id || 'unknown';
                const profilePic = avatarMap.get(participantId) || '';

                if (!profilePic && participantId !== 'unknown') {
                    console.log(`[DEBUG] Still no profile pic found for participant ${participantId} (${otherParticipant?.name}) after batch fetch. This user will show initials.`);
                }

                return {
                    id: conv.id,
                    participantId: participantId,
                    participantName: otherParticipant?.name || 'Unknown User',
                    participantPic: profilePic,
                    lastMessage: conv.snippet || 'No messages yet',
                    lastMessageTime: new Date(conv.updated_time).toISOString(),
                    unreadCount: conv.unread_count || 0,
                    isOnline: false,
                };
            });

            console.log(`Successfully fetched ${conversations.length} conversation(s) with real profile pics`);
            return NextResponse.json(conversations);
        } catch (error) {
            console.error('Error fetching conversations:', error);
            lastError = error;

            // Return a more specific error message based on the error type
            let errorMessage = 'Failed to fetch conversations from Facebook.';

            if (lastError?.code === 190) {
                errorMessage = 'Invalid Page Access Token. Your token must be a Page Access Token (not User token) with pages_messaging permission. Please verify your token in Facebook\'s Access Token Debugger.';
            } else if (lastError?.code === 100) {
                errorMessage = 'This page does not exist or you don\'t have permission to access it. Verify the page ID and token permissions.';
            } else if (lastError?.type === 'OAuthException') {
                errorMessage = `OAuth Error: ${lastError.message || 'Authentication failed'}. Please check your Page Access Token has the required permissions (pages_messaging).`;
            } else if (lastError?.message) {
                errorMessage = lastError.message;
            } else {
                errorMessage = 'Failed to fetch conversations. This page may not have Messenger enabled or the access token may not have the required permissions (pages_messaging).';
            }

            return NextResponse.json(
                { error: errorMessage },
                { status: 500 }
            );
        }
    } catch (error) {
        console.error('Error in conversations API route:', error);
        return NextResponse.json(
            { error: 'Failed to fetch conversations' },
            { status: 500 }
        );
    }
}
