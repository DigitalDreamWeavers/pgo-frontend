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

export async function GET(
    request: Request,
    context: { params: any }
) {
    try {
        const { accountId, conversationId } = await context.params;

        // Get access tokens from server-side environment variables
        const user1Token = process.env.FB_USER1_ACCESS_TOKEN;
        const user1Page1Token = process.env.FB_USER1_PAGE1_ACCESS_TOKEN;
        const user1Page2Token = process.env.FB_USER1_PAGE2_ACCESS_TOKEN;
        const user2Token = process.env.FB_USER2_ACCESS_TOKEN;
        const user2Page1Token = process.env.FB_USER2_PAGE1_ACCESS_TOKEN;

        // Collect all valid tokens
        const tokens = [user1Token, user1Page1Token, user1Page2Token, user2Token, user2Page1Token].filter(
            (token): token is string => !!token
        );

        // Check for specific token index
        const url = new URL(request.url);
        const tokenIndexParam = url.searchParams.get('tokenIndex');
        let tokensToTry = tokens;

        if (tokenIndexParam !== null) {
            const tokenIndex = parseInt(tokenIndexParam, 10);
            if (!isNaN(tokenIndex) && tokenIndex >= 0 && tokenIndex < tokens.length) {
                console.log(`Using specific token at index ${tokenIndex} for GET messages`);
                tokensToTry = [tokens[tokenIndex]];
            }
        }

        if (tokens.length === 0) {
            console.error('No Facebook access tokens configured');
            return NextResponse.json(
                { error: 'No Facebook access tokens configured. Please update .env.local' },
                { status: 500 }
            );
        }

        console.log(`Fetching messages for conversation ${conversationId}`);
        let lastError: any = null;

        // Try to fetch messages with each token until one succeeds
        for (const token of tokensToTry) {
            try {
                const url = `https://graph.facebook.com/v18.0/${conversationId}?fields=messages{id,from,message,created_time}&access_token=${token}`;
                const response = await fetch(url);
                const data = await response.json();

                if (data.error) {
                    console.error('Facebook API error fetching messages:', {
                        code: data.error.code,
                        type: data.error.type,
                        message: data.error.message
                    });
                    lastError = data.error;
                    continue; // Try next token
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
                continue; // Try next token
            }
        }

        // If we get here, all tokens failed
        console.error('All tokens failed to fetch messages. Last error:', lastError);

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
        const { message } = body;

        if (!message || typeof message !== 'string') {
            return NextResponse.json(
                { error: 'Message is required' },
                { status: 400 }
            );
        }

        // Get access tokens from server-side environment variables
        const user1Token = process.env.FB_USER1_ACCESS_TOKEN;
        const user1Page1Token = process.env.FB_USER1_PAGE1_ACCESS_TOKEN;
        const user1Page2Token = process.env.FB_USER1_PAGE2_ACCESS_TOKEN;
        const user2Token = process.env.FB_USER2_ACCESS_TOKEN;
        const user2Page1Token = process.env.FB_USER2_PAGE1_ACCESS_TOKEN;

        // Collect all valid tokens
        const tokens = [user1Token, user1Page1Token, user1Page2Token, user2Token, user2Page1Token].filter(
            (token): token is string => !!token
        );

        // Check for specific token index
        const url = new URL(request.url);
        const tokenIndexParam = url.searchParams.get('tokenIndex');
        let tokensToTry = tokens;

        if (tokenIndexParam !== null) {
            const tokenIndex = parseInt(tokenIndexParam, 10);
            if (!isNaN(tokenIndex) && tokenIndex >= 0 && tokenIndex < tokens.length) {
                console.log(`Using specific token at index ${tokenIndex} for POST message`);
                tokensToTry = [tokens[tokenIndex]];
            }
        }

        if (tokens.length === 0) {
            console.error('No Facebook access tokens configured');
            return NextResponse.json(
                { error: 'No Facebook access tokens configured. Please update .env.local' },
                { status: 500 }
            );
        }

        console.log(`Sending message to conversation ${conversationId} via page ${accountId}`);
        let lastError: any = null;

        // First, we need to get the participant ID (PSID) from the conversation
        // The conversationId is not the same as the recipient PSID
        let recipientId = conversationId;

        // Try to fetch conversation details to get the actual participant PSID
        for (const token of tokensToTry) {
            try {
                const convUrl = `https://graph.facebook.com/v18.0/${conversationId}?fields=participants&access_token=${token}`;
                const convResponse = await fetch(convUrl);
                const convData = await convResponse.json();

                if (convResponse.ok && convData.participants?.data) {
                    // Find the participant that is NOT the page
                    const participant = convData.participants.data.find((p: any) => p.id !== accountId);
                    if (participant) {
                        recipientId = participant.id;
                        console.log(`Found recipient PSID: ${recipientId}`);
                        break;
                    }
                }
            } catch (error) {
                console.error('Error fetching conversation participants:', error);
            }
        }

        // Try to send message with each token until one succeeds
        for (const token of tokensToTry) {
            try {
                const url = `https://graph.facebook.com/v18.0/${accountId}/messages`;
                const payload = {
                    recipient: { id: recipientId },
                    message: { text: message },
                    access_token: token,
                };

                console.log('Sending message with payload:', { recipient: recipientId, messageLength: message.length });

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload),
                });

                const data = await response.json();

                if (data.error) {
                    console.error('Facebook API error sending message:', {
                        code: data.error.code,
                        type: data.error.type,
                        message: data.error.message,
                        fbtrace_id: data.error.fbtrace_id
                    });
                    lastError = data.error;

                    if (data.error.code === 190) {
                        console.error('OAuth Error: Token must be a Page Access Token with pages_messaging permission');
                    }

                    continue; // Try next token
                }

                if (response.ok) {
                    console.log('Message sent successfully:', data);

                    // Log to backend for ORM Analytics
                    try {
                        const cookieStore = await cookies();
                        const token = cookieStore.get('token')?.value;

                        await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/sms/fb-logs`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                fb_account_id: accountId,
                                fb_conversation_id: conversationId,
                                message: message,
                                recipient_id: recipientId,
                                recipient_name: 'Contact' // We don't have the name here easily, so we use a placeholder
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
                console.error(`Error sending message:`, error);
                lastError = error;
                continue; // Try next token
            }
        }

        // If we get here, all tokens failed
        console.error('All tokens failed to send message. Last error:', lastError);

        let errorMessage = 'Failed to send message to Facebook';
        if (lastError?.code === 190) {
            errorMessage = 'Invalid Page Access Token. Your token must have pages_messaging permission to send messages.';
        } else if (lastError?.code === 551) {
            errorMessage = 'This user cannot receive messages at this time.';
        } else if (lastError?.message) {
            errorMessage = lastError.message;
        }

        return NextResponse.json(
            { error: errorMessage },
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
