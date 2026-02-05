"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, notFound } from "next/navigation";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";

interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  timestamp: Date;
  isRead: boolean;
}

interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantPic: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  isOnline: boolean;
  messages: Message[];
}

// Removed mock conversations data - now using real Facebook data only

export default function AccountMessengerPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [showConversationList, setShowConversationList] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [account, setAccount] = useState<any>(null);
  const [accountLoading, setAccountLoading] = useState(true);
  const [accountError, setAccountError] = useState<string | null>(null);
  const params = useParams();
  const accountId = params.accountId as string;
  const { accentColorValue } = useAccentColor();
  const { setCustomBreadcrumbs } = useBreadcrumb();

  // Fetch account data
  useEffect(() => {
    const fetchAccount = async () => {
      try {
        setAccountLoading(true);
        setAccountError(null);

        // Fetch from the secure server-side API route
        const response = await fetch('/api/fb-pages');

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const accounts = await response.json();

        if (accounts.error) {
          throw new Error(accounts.error);
        }

        if (Array.isArray(accounts) && accounts.length > 0) {
          const foundAccount = accounts.find((acc: any) => acc.id === accountId);
          if (foundAccount) {
            setAccount(foundAccount);
          } else {
            setAccountError('Account not found');
          }
        } else {
          setAccountError('No Facebook pages found');
        }
      } catch (err) {
        console.error('Error fetching account:', err);
        setAccountError(err instanceof Error ? err.message : 'Failed to connect to Facebook API');
      } finally {
        setAccountLoading(false);
      }
    };

    if (accountId) {
      fetchAccount();
    }
  }, [accountId]);

  // Load conversations when account is found
  useEffect(() => {
    if (account && !accountLoading) {
      // Fetch conversations from API
      const fetchConversations = async () => {
        try {
          setLoading(true);
          setError(null);

          // Pass tokenIndex if available so API uses the correct token for this page
          const tokenParam = account.tokenIndex !== undefined ? `?tokenIndex=${account.tokenIndex}` : '';
          const response = await fetch(`/api/fb-pages/${account.id}/conversations${tokenParam}`);

          if (response.ok) {
            const data = await response.json();
            // Convert date strings back to Date objects
            const processedData = data.map((conv: any) => ({
              ...conv,
              lastMessageTime: new Date(conv.lastMessageTime),
            }));
            setConversations(processedData);
          } else {
            const errorData = await response.json();
            setError(errorData.error || 'Failed to fetch conversations');
          }
        } catch (error) {
          console.error('Error fetching conversations:', error);
          const errorMsg = error instanceof Error ? error.message : 'Failed to connect to Facebook API';
          // Check if it's a permissions error
          if (errorMsg.includes('permissions') || errorMsg.includes('OAuthException')) {
            setError('Messenger access not available. Your access token may need pages_messaging permission, or this page may not have Messenger enabled.');
          } else {
            if (errorMsg.includes('Unexpected token') || errorMsg.includes('valid JSON')) {
              setError('The server returned an unexpected response. This might be due to a configuration issue or the session expiring. Please try refreshing the page.');
            } else {
              setError(errorMsg);
            }
          }
        } finally {
          setLoading(false);
        }
      };

      fetchConversations();
    }
  }, [account, accountLoading]);

  // Set breadcrumbs
  useEffect(() => {
    if (account) {
      setCustomBreadcrumbs([
        { label: "Home", href: "/dashboard" },
        { label: "FB Pages", href: "/dashboard/fb-pages" },
        { label: account.name },
      ]);
    }

    return () => {
      setCustomBreadcrumbs(null);
    };
  }, [account, setCustomBreadcrumbs]);

  // Show loading state while fetching account
  if (accountLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900 dark:border-zinc-100"></div>
        <span className="ml-3 text-zinc-600 dark:text-zinc-400">Loading account...</span>
      </div>
    );
  }

  // Show error state if account fetch failed
  if (accountError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 max-w-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                Account Not Found
              </h3>
              <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                {accountError}
              </div>
              <div className="mt-4">
                <button
                  onClick={() => window.history.back()}
                  className="bg-red-50 dark:bg-red-900/20 px-2 py-1.5 rounded-md text-sm font-medium text-red-800 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-900/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600"
                >
                  Go Back
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!account) {
    notFound();
  }

  // Filter conversations based on search
  const filteredConversations = conversations.filter((conv) =>
    conv.participantName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Format time for display
  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);

    if (hours < 1) {
      return minutes < 1 ? "Just now" : `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedConversation || !account) return;

    try {
      const tokenParam = account.tokenIndex !== undefined ? `?tokenIndex=${account.tokenIndex}` : '';
      const response = await fetch(`/api/fb-pages/${account.id}/messages/${selectedConversation.id}${tokenParam}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify({
          message: messageInput.trim(),
          recipientId: selectedConversation.participantId
        }),
      });

      if (response.ok) {
        const newMessage = await response.json();

        // Convert timestamp string back to Date object
        const processedNewMessage = {
          ...newMessage,
          timestamp: new Date(newMessage.timestamp),
        };

        // Update conversation with new message
        setConversations((prev) =>
          prev.map((conv) => {
            if (conv.id === selectedConversation.id) {
              return {
                ...conv,
                lastMessage: processedNewMessage.text,
                lastMessageTime: processedNewMessage.timestamp,
                messages: [...(conv.messages || []), processedNewMessage],
              };
            }
            return conv;
          })
        );

        // Update selected conversation
        setSelectedConversation((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            lastMessage: processedNewMessage.text,
            lastMessageTime: processedNewMessage.timestamp,
            messages: [...(prev.messages || []), processedNewMessage],
          };
        });

        setMessageInput("");
      } else {
        const errorData = await response.json();
        console.error('Error sending message:', errorData);
        console.error('Full error response:', JSON.stringify(errorData, null, 2));
        const errorMsg = errorData?.error || JSON.stringify(errorData) || 'Unknown error';
        alert(`Failed to send message: ${errorMsg}`);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please check the console for details.');
    }
  };

  return (
    <>
      {/* Page Header */}
      <div className="mb-4">
        <div className="flex items-center gap-4">
          <img
            src={account.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(account.name)}&background=random`}
            alt={account.name}
            className="w-12 h-12 rounded-full object-cover shrink-0 border-2"
            style={{ borderColor: accentColorValue }}
          />
          <div>
            <h1
              className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-zinc-100"
              style={{ fontFamily: "var(--font-cinzel), serif" }}
            >
              {account.name}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Messenger
            </p>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900 dark:border-zinc-100"></div>
          <span className="ml-3 text-zinc-600 dark:text-zinc-400">Loading conversations...</span>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                Error Loading Conversations
              </h3>
              <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
              {error.includes('Page Access Token') && (
                <div className="mt-3 text-sm text-red-700 dark:text-red-300">
                  <p className="font-semibold mb-2">To fix this issue:</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Verify your token is a <strong>Page Access Token</strong> (not User token)</li>
                    <li>Ensure it has <code className="bg-red-100 dark:bg-red-950 px-1 py-0.5 rounded">pages_messaging</code> permission</li>
                    <li>Check the token in <a href="https://developers.facebook.com/tools/debug/accesstoken/" target="_blank" rel="noopener noreferrer" className="underline hover:text-red-900 dark:hover:text-red-100">Facebook's Token Debugger</a></li>
                  </ol>
                </div>
              )}
              <div className="mt-4">
                <div className="-mx-2 -my-1.5 flex">
                  <button
                    onClick={() => window.location.reload()}
                    className="bg-red-50 dark:bg-red-900/20 px-2 py-1.5 rounded-md text-sm font-medium text-red-800 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-900/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600"
                  >
                    Retry
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Messenger Interface */}
      {!loading && !error && (
        <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-280px)] min-h-[600px]">
          {/* Conversation List Sidebar */}
          <div
            className={`
            ${showConversationList ? "flex" : "hidden"} lg:flex
            flex-col
            w-full lg:w-80
            bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800
            overflow-hidden
          `}
          >
            {/* Conversation List Header */}
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  Conversations
                </h2>
                <button
                  onClick={() => setShowConversationList(false)}
                  className="lg:hidden p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              {/* Search */}
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 dark:text-zinc-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search conversations..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 text-sm"
                />
              </div>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto">
              {filteredConversations.length > 0 ? (
                filteredConversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={async () => {
                      // If clicking the same conversation and it already has messages, don't re-fetch
                      if (selectedConversation?.id === conv.id && selectedConversation.messages && selectedConversation.messages.length > 0) {
                        setSelectedConversation(selectedConversation);
                        return;
                      }

                      // Fetch messages for this conversation
                      try {
                        const response = await fetch(`/api/fb-pages/${account.id}/messages/${conv.id}`);
                        if (response.ok) {
                          const messages = await response.json();
                          // Convert timestamp strings back to Date objects
                          const processedMessages = messages.map((msg: any) => ({
                            ...msg,
                            timestamp: new Date(msg.timestamp),
                          }));
                          const conversationWithMessages = { ...conv, messages: processedMessages };
                          setSelectedConversation(conversationWithMessages);
                        } else {
                          // Fallback to conversation with empty messages array if API fails
                          setSelectedConversation({ ...conv, messages: [] });
                        }
                      } catch (error) {
                        console.error('Error fetching messages:', error);
                        // Fallback to conversation with empty messages array if API fails
                        setSelectedConversation({ ...conv, messages: [] });
                      }
                      setShowConversationList(false);
                    }}
                    className={`
                    p-4 border-b border-zinc-200 dark:border-zinc-800 cursor-pointer
                    transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/50
                    ${selectedConversation?.id === conv.id
                        ? "bg-zinc-50 dark:bg-zinc-900/50"
                        : ""
                      }
                  `}
                    style={
                      selectedConversation?.id === conv.id
                        ? { backgroundColor: `${accentColorValue}08` }
                        : undefined
                    }
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative shrink-0">
                        <img
                          src={conv.participantPic || `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.participantName)}&background=random`}
                          alt={conv.participantName}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover border-2"
                          style={{ borderColor: accentColorValue }}
                          onError={(e) => {
                            console.warn(`[DEBUG] Avatar load failed for ${conv.participantName} (${conv.participantId}). URL: ${conv.participantPic}`);
                            e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.participantName)}&background=random`;
                          }}
                        />
                        {conv.isOnline && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-zinc-900" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                            {conv.participantName}
                          </h3>
                          <span className="text-xs text-zinc-500 dark:text-zinc-500 shrink-0 ml-2">
                            {formatTime(conv.lastMessageTime)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-zinc-600 dark:text-zinc-400 truncate">
                            {conv.lastMessage}
                          </p>
                          {conv.unreadCount > 0 && (
                            <span
                              className="px-2 py-0.5 rounded-full text-xs font-medium text-white shrink-0 ml-2"
                              style={{ backgroundColor: accentColorValue }}
                            >
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    No conversations found
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowConversationList(true)}
                      className="lg:hidden p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 19l-7-7m0 0l7-7m-7 7h18"
                        />
                      </svg>
                    </button>
                    <div className="relative">
                      <img
                        src={selectedConversation.participantPic || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedConversation.participantName)}&background=random`}
                        alt={selectedConversation.participantName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border-2"
                        style={{ borderColor: accentColorValue }}
                        onError={(e) => {
                          console.warn(`[DEBUG] Header avatar load failed for ${selectedConversation.participantName}. URL: ${selectedConversation.participantPic}`);
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedConversation.participantName)}&background=random`;
                        }}
                      />
                      {selectedConversation.isOnline && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-zinc-900" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {selectedConversation.participantName}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-500">
                        {selectedConversation.isOnline ? "Online" : "Offline"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {selectedConversation.messages && selectedConversation.messages.length > 0 ? (
                    selectedConversation.messages.map((message) => {
                      const isFromAccount = message.senderId === account.id;
                      return (
                        <div
                          key={message.id}
                          className={`flex ${isFromAccount ? "justify-end" : "justify-start"
                            }`}
                        >
                          <div
                            className={`max-w-[70%] sm:max-w-[60%] ${isFromAccount ? "order-2" : "order-1"
                              }`}
                          >
                            <div className="flex items-end gap-2">
                              {!isFromAccount && (
                                <img
                                  src={selectedConversation.participantPic || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedConversation.participantName)}&background=random`}
                                  alt={selectedConversation.participantName}
                                  referrerPolicy="no-referrer"
                                  className="w-8 h-8 rounded-full object-cover shrink-0 border-2"
                                  style={{ borderColor: accentColorValue }}
                                  onError={(e) => {
                                    console.warn(`[DEBUG] Message avatar load failed for participant. URL: ${selectedConversation.participantPic}`);
                                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedConversation.participantName)}&background=random`;
                                  }}
                                />
                              )}
                              <div
                                className={`rounded-2xl px-4 py-2 ${isFromAccount
                                  ? "rounded-br-sm"
                                  : "rounded-bl-sm bg-zinc-700 dark:bg-zinc-800"
                                  }`}
                                style={
                                  isFromAccount
                                    ? {
                                      backgroundColor: accentColorValue,
                                      color: "white",
                                    }
                                    : {
                                      color: "white",
                                    }
                                }
                              >
                                <p className="text-sm whitespace-pre-wrap break-words text-white overflow-hidden word-break" style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}>
                                  {message.text}
                                </p>
                                <p
                                  className={`text-xs mt-1 ${isFromAccount
                                    ? "text-white/70"
                                    : "text-white/70"
                                    }`}
                                >
                                  {message.timestamp.toLocaleTimeString("en-US", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                              </div>
                              {isFromAccount && (
                                <img
                                  src={account.profilePic}
                                  alt={account.name}
                                  className="w-8 h-8 rounded-full object-cover shrink-0 border-2"
                                  style={{ borderColor: accentColorValue }}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <svg
                          className="mx-auto h-12 w-12 text-zinc-400 dark:text-zinc-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03 8 9 8s9 3.582 9 8z"
                          />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          No messages yet
                        </h3>
                        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                          Start a conversation by sending a message.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-end gap-2">
                    <div className="flex-1 relative">
                      <textarea
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder="Type a message..."
                        rows={1}
                        className="w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 resize-none focus:outline-none focus:ring-2 max-h-32 transition-colors"
                        style={{
                          borderColor: messageInput
                            ? accentColorValue
                            : "rgb(209 213 219)",
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = accentColorValue;
                          e.currentTarget.style.setProperty(
                            "--tw-ring-color",
                            accentColorValue
                          );
                        }}
                        onBlur={(e) => {
                          if (!messageInput) {
                            e.currentTarget.style.borderColor = "";
                          }
                        }}
                      />
                    </div>
                    <button
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim()}
                      className="p-2.5 rounded-xl text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg shrink-0"
                      style={{
                        backgroundColor: accentColorValue,
                      }}
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <svg
                    className="w-16 h-16 mx-auto mb-4 text-zinc-400 dark:text-zinc-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                    />
                  </svg>
                  <p className="text-zinc-500 dark:text-zinc-400">
                    Select a conversation to start messaging
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
