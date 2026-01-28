"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FBAccount } from "./types";
import { useAccentColor } from "@/contexts/AccentColorContext";

export default function FBPagesPage() {
  const { accentColorValue } = useAccentColor();
  const [accounts, setAccounts] = useState<FBAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [errorDetails, setErrorDetails] = useState<string[]>([]);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoading(true);
        setError(null);
        setErrorDetails([]);

        // Fetch from the secure server-side API route
        const response = await fetch('/api/fb-pages');

        // Check if response is actually JSON
        const contentType = response.headers.get('content-type');
        const isJson = contentType && contentType.includes('application/json');

        const data = isJson ? await response.json() : null;

        if (!response.ok) {
          setError(data?.error || `API error: ${response.status}`);
          setErrorDetails(data?.details || []);
          setAccounts([]);
          return;
        }

        if (Array.isArray(data) && data.length > 0) {
          setAccounts(data);
        } else {
          setError('No Facebook pages found');
          setAccounts([]);
        }
      } catch (err) {
        console.error('Error fetching accounts:', err);
        setError(err instanceof Error ? err.message : 'Failed to connect to Facebook API');
        setAccounts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  return (
    <>
      {/* Page Header */}
      <div className="mb-4">
        <h1
          className="text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1"
          style={{ fontFamily: "var(--font-cinzel), serif" }}
        >
          FB Pages
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Select a Facebook account to manage
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900 dark:border-zinc-100"></div>
          <span className="ml-3 text-zinc-600 dark:text-zinc-400">Loading Facebook pages...</span>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3 w-full">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                Error Loading Facebook Pages
              </h3>
              <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>

              {errorDetails.length > 0 && (
                <div className="mt-4 bg-white/50 dark:bg-black/20 rounded p-3 overflow-x-auto">
                  <p className="text-xs font-semibold mb-2 uppercase tracking-wider text-red-900 dark:text-red-100">Token Status Details:</p>
                  <ul className="text-xs space-y-2">
                    {errorDetails.map((detail, idx) => (
                      <li key={idx} className="border-b border-red-200/50 dark:border-red-800/30 pb-2 last:border-0 last:pb-0">
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => window.location.reload()}
                  className="bg-red-100 dark:bg-red-900/40 px-3 py-2 rounded-md text-sm font-medium text-red-800 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-900/60 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600 transition-colors"
                >
                  Retry
                </button>
                <Link
                  href="https://developers.facebook.com/tools/debug/accesstoken/"
                  target="_blank"
                  className="bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-md text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-600 transition-colors"
                >
                  Debug Tokens
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Cards */}
      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {accounts.map((account) => (
            <Link
              key={account.id}
              href={`/dashboard/fb-pages/${account.id}`}
              className="
              bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6
              transition-all duration-200 cursor-pointer
              hover:shadow-lg hover:scale-[1.02]
              flex flex-col
            "
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = accentColorValue;
                e.currentTarget.style.backgroundColor = `${accentColorValue}08`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "";
                e.currentTarget.style.backgroundColor = "";
              }}
            >
              {/* Profile Picture and Account Info */}
              <div className="flex items-start gap-4 mb-4">
                <img
                  src={account.profilePic}
                  alt={account.name}
                  className="w-16 h-16 rounded-full object-cover shrink-0 border-2"
                  style={{ borderColor: accentColorValue }}
                />
                <div className="flex-1 min-w-0">
                  <h3
                    className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-1 truncate"
                    style={{
                      fontFamily: "var(--font-cinzel), serif",
                      color: accentColorValue,
                    }}
                  >
                    {account.name}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 truncate">
                    {account.username}
                  </p>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4 line-clamp-2">
                {account.description}
              </p>

              {/* Followers and Status */}
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-500 mb-1">
                    Followers
                  </p>
                  <p
                    className="text-xl font-bold"
                    style={{
                      fontFamily: "var(--font-cinzel), serif",
                      color: accentColorValue,
                    }}
                  >
                    {account.followers.toLocaleString()}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${account.isActive
                    ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                    : "bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-400"
                    }`}
                >
                  {account.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
