import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

interface FacebookMessage {
    id: string;
    from: {
        id: string;
        name: string;
    };
    message: string;
    created_time: string;
}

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
        const { accountId, conversationId } = await context.params;

        // Get PAGE access tokens from server-side environment variables
        const user1Page1Token = process.env.FB_USER1_PAGE1_ACCESS_TOKEN;
        const user1Page2Token = process.env.FB_USER1_PAGE2_ACCESS_TOKEN;
        const user2Page1Token = process.env.FB_USER2_PAGE1_ACCESS_TOKEN;

        // Collect all valid PAGE tokens
        const pageTokens = [user1Page1Token, user1Page2Token, user2Page1Token].filter(
            (token): token is string => !!token
        );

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

        console.log(`Fetching messages for conversation ${conversationId}`);
        let lastError: any = null;

        try {
            const url = `https://graph.facebook.com/v18.0/${conversationId}?fields=messages{id,from,message,created_time}&access_token=${correctToken}`;
            const response = await fetch(url);
            const data = await response.json();

            if (data.error) {
                console.error('Facebook API error fetching messages:', {
                    code: data.error.code,
                    type: data.error.type,
                    message: data.error.message
                });
                lastError = data.error;
                throw new Error(data.error.message || 'Facebook API error');
            }

            if (response.ok) {
                if (!data.messages || !data.messages.data) {
                    console.log('No messages found in conversation');
                    return NextResponse.json([]);
                }

                // Transform Facebook API response to our format
                const messages = data.messages.data.map((msg: FacebookMessage) => ({
                    id: msg.id,
                    text: msg.message || '',
                    senderId: msg.from.id,
                    senderName: msg.from.name,
                    timestamp: new Date(msg.created_time).toISOString(),
                    isRead: true, // Assume all fetched messages are read
                })).reverse(); // Reverse to get chronological order

                console.log(`Successfully fetched ${messages.length} message(s)`);
                return NextResponse.json(messages);
            }
        } catch (error) {
            console.error(`Error fetching messages:`, error);
            lastError = error;
        }

        // Error handling
        console.error('Failed to fetch messages. Last error:', lastError);

        let errorMessage = 'Failed to fetch messages from Facebook';
        if (lastError?.code === 190) {
            errorMessage = 'Invalid Page Access Token. Please verify your token has pages_messaging permission.';
        } else if (lastError?.message) {
            errorMessage = lastError.message;
        }

        return NextResponse.json(
            { error: errorMessage },
            { status: 500 }
        );
    } catch (error) {
        console.error('Error in messages API route:', error);
        return NextResponse.json(
            { error: 'Failed to fetch messages' },
            { status: 500 }
        );
    }
}

export async function POST(
    request: Request,
    context: { params: any }
) {
    try {
        const { accountId, conversationId } = await context.params;
        const body = await request.json();
        const { message, recipientId: bodyRecipientId } = body;

        if (!message || typeof message !== 'string') {
            return NextResponse.json(
                { error: 'Message is required' },
                { status: 400 }
            );
        }

        // Get all page access tokens from environment variables
        const user1Page1Token = process.env.FB_USER1_PAGE1_ACCESS_TOKEN;
        const user1Page2Token = process.env.FB_USER1_PAGE2_ACCESS_TOKEN;
        const user2Page1Token = process.env.FB_USER2_PAGE1_ACCESS_TOKEN;

        const allPageTokens = [user1Page1Token, user1Page2Token, user2Page1Token].filter(
            (token): token is string => !!token
        );

        if (allPageTokens.length === 0) {
            console.error('No Page Access Tokens configured');
            return NextResponse.json(
                { error: 'No Page Access Tokens configured in environment variables. Please add FB_USER*_PAGE*_ACCESS_TOKEN to your .env file' },
                { status: 500 }
            );
        }

        // Find which token belongs to this specific page by checking each token
        let pageAccessToken: string | null = null;

        console.log(`Looking for token for page ${accountId}...`);
        for (const token of allPageTokens) {
            try {
                // Check if this token belongs to the page we're trying to message from
                const resolved = await resolvePageInfoFromToken(token);
                if (resolved.pageId) {
                    console.log(`Checked token via ${resolved.source}, got page ID: ${resolved.pageId}, looking for: ${accountId}`);
                }

                if (resolved.pageId === accountId) {
                    pageAccessToken = token;
                    console.log(`✓ Found correct PAGE token for page ${accountId} (${resolved.pageName || 'Unknown'})`);
                    break;
                }
            } catch (err) {
                console.error('Error checking token:', err);
                continue;
            }
        }

        if (!pageAccessToken) {
            console.error(`❌ No access token found for page ${accountId}`);
            console.error(`Available tokens checked: ${allPageTokens.length}`);
            return NextResponse.json(
                { error: `No access token found for this page. Please ensure you have a Page Access Token configured for page ID ${accountId}. Check that FB_USER*_PAGE*_ACCESS_TOKEN environment variables are correctly set.` },
                { status: 404 }
            );
        }

        const tokensToTry = [pageAccessToken];

        console.log(`Sending message to conversation ${conversationId} via page ${accountId}`);
        let lastError: any = null;

        // Determine recipient ID (PSID):
        // 1. Use bodyRecipientId if provided (most reliable as it comes from frontend)
        // 2. Try to fetch from conversation participants
        // 3. Try to fetch from latest message sender
        // 4. Fallback to conversationId (unlikely to work for Messenger threads)
        let recipientId = bodyRecipientId;

        if (!recipientId) {
            console.log(`No recipientId in body, attempting resolution for thread ${conversationId}`);
            for (const token of tokensToTry) {
                try {
                    const convUrl = `https://graph.facebook.com/v18.0/${conversationId}?fields=participants,messages{from}&access_token=${token}`;
                    const convResponse = await fetch(convUrl);
                    const convData = await convResponse.json();

                    if (convResponse.ok) {
                        // Priority 1: Check participants list
                        if (convData.participants?.data) {
                            const participant = convData.participants.data.find((p: any) => p.id !== accountId);
                            if (participant) {
                                recipientId = participant.id;
                                console.log(`Resolved recipient PSID from participants: ${recipientId}`);
                                break;
                            }
                        }

                        // Priority 2: Check latest message sender
                        if (convData.messages?.data?.[0]?.from) {
                            const sender = convData.messages.data[0].from;
                            if (sender.id !== accountId) {
                                recipientId = sender.id;
                                console.log(`Resolved recipient PSID from latest message: ${recipientId}`);
                                break;
                            }
                        }
                    }
                } catch (error) {
                    console.error('Error in participant resolution:', error);
                }
            }
        }

        if (!recipientId) {
            console.warn(`Could not resolve PSID for ${conversationId}, using conversation ID as last resort`);
            recipientId = conversationId;
        }

        // Send message using the Send API (/{page_id}/messages)
        for (const token of tokensToTry) {
            try {
                // First, validate the token type by checking token info
                const debugUrl = `https://graph.facebook.com/v18.0/debug_token?input_token=${token}&access_token=${token}`;
                const debugResponse = await fetch(debugUrl);
                const debugData = await debugResponse.json();

                if (debugData.data) {
                    console.log('Token validation:', {
                        type: debugData.data.type,
                        app_id: debugData.data.app_id,
                        valid: debugData.data.is_valid,
                        scopes: debugData.data.scopes,
                        expires_at: debugData.data.expires_at
                    });

                    // Check if it's a PAGE token (required for sending messages)
                    if (debugData.data.type !== 'PAGE') {
                        console.error(`Token is type "${debugData.data.type}" but must be type "PAGE" to send messages`);
                        lastError = {
                            code: 1,
                            type: 'OAuthException',
                            message: `Invalid token type. Expected PAGE token but got ${debugData.data.type} token. Please use a Page Access Token with pages_messaging permission.`
                        };
                        continue; // Try next token
                    }

                    // Check for required scopes
                    const hasMessagingPermission = debugData.data.scopes?.includes('pages_messaging');
                    if (!hasMessagingPermission) {
                        console.error('Token missing pages_messaging permission. Scopes:', debugData.data.scopes);
                        lastError = {
                            code: 1,
                            type: 'OAuthException',
                            message: 'Token is missing pages_messaging permission. Please regenerate your Page Access Token with the required permission.'
                        };
                        continue; // Try next token
                    }
                }

                // Access token must be in the URL as per Facebook Graph API documentation
                const url = `https://graph.facebook.com/v18.0/${accountId}/messages?access_token=${token}`;

                const requestBody = {
                    messaging_type: 'RESPONSE',
                    recipient: { id: recipientId },
                    message: { text: message }
                };

                console.log(`Sending message via Send API:`, {
                    url: `https://graph.facebook.com/v18.0/${accountId}/messages`,
                    recipientId,
                    messageLength: message.length,
                    body: requestBody
                });

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestBody),
                });

                const data = await response.json();

                // Log full response for debugging
                console.log('Facebook Send API Response:', {
                    status: response.status,
                    statusText: response.statusText,
                    data: JSON.stringify(data, null, 2)
                });

                if (data.error) {
                    console.error('Facebook API error in Send API:', {
                        code: data.error.code,
                        type: data.error.type,
                        message: data.error.message,
                        error_subcode: data.error.error_subcode,
                        fbtrace_id: data.error.fbtrace_id,
                        recipientId: recipientId,
                        accountId: accountId
                    });
                    lastError = data.error;
                    continue; // Try next token
                }

                if (response.ok) {
                    console.log('Message sent successfully via Send API:', data);

                    // Log to backend for ORM Analytics
                    try {
                        const cookieStore = await cookies();
                        const authToken = cookieStore.get('token')?.value;

                        await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/sms/fb-logs`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${authToken}`
                            },
                            body: JSON.stringify({
                                fb_account_id: accountId,
                                fb_conversation_id: conversationId,
                                message: message,
                                recipient_id: recipientId,
                                recipient_name: 'Contact'
                            })
                        });
                    } catch (logError) {
                        console.error('Failed to log FB message to backend:', logError);
                    }

                    // Return the new message in our format
                    return NextResponse.json({
                        id: data.message_id || `msg_${Date.now()}`,
                        text: message,
                        senderId: accountId,
                        senderName: 'You',
                        timestamp: new Date().toISOString(),
                        isRead: true,
                    });
                }
            } catch (error) {
                console.error(`Error in Send API request:`, error);
                lastError = error;
                continue; // Try next token
            }
        }

        // If we get here, all tokens failed
        console.error('All tokens failed to send message. Last error:', lastError);

        let errorMessage = 'Failed to send message to Facebook';
        let errorDetails = {};

        if (lastError?.code === 1) {
            errorMessage = lastError.message || 'OAuthException: You are likely using a User Access Token instead of a Page Access Token. To send messages, you MUST use a Page Access Token with pages_messaging permission. Visit https://developers.facebook.com/tools/explorer to generate a proper Page Access Token.';
        } else if (lastError?.code === 190) {
            errorMessage = 'Invalid Page Access Token. Your token must have pages_messaging permission to send messages.';
        } else if (lastError?.code === 551) {
            errorMessage = 'This user cannot receive messages at this time.';
        } else if (lastError?.code === 10) {
            errorMessage = 'Permission denied. Your access token does not have the required permissions (pages_messaging, pages_manage_metadata).';
        } else if (lastError?.code === 200) {
            errorMessage = 'Permission error. Ensure your Page access token has pages_messaging permission.';
        } else if (lastError?.code === 100) {
            errorMessage = 'Invalid parameter. Check that the recipient ID and message format are correct.';
            errorDetails = { recipientId, accountId };
        } else if (lastError?.message) {
            errorMessage = lastError.message;
        }

        return NextResponse.json(
            {
                error: errorMessage,
                details: errorDetails,
                facebook_error: lastError
            },
            { status: 500 }
        );
    } catch (error) {
        console.error('Error in send message API route:', error);
        return NextResponse.json(
            { error: 'Failed to send message' },
            { status: 500 }
        );
    }
}
