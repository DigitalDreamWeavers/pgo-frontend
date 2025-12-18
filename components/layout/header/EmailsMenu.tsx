"use client";

import React from "react";
import { Mail } from "lucide-react";
import { SAMPLE_EMAILS } from "./constants";

interface EmailsMenuProps {
  isOpen: boolean;
  onToggle: () => void;
  count: number;
  setCount: (val: number) => void;
  accentColor: string;
  onViewAll: () => void;
}

export function EmailsMenu({ isOpen, onToggle, count, setCount, accentColor, onViewAll }: EmailsMenuProps) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="relative p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        title="Email"
      >
        <Mail className="text-zinc-600 dark:text-zinc-400" size={28} />
        {count > 0 && (
          <>
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs font-bold text-white flex items-center justify-center" style={{ backgroundColor: accentColor }}>
              {count > 9 ? "9+" : count}
            </span>
          </>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={onToggle} />
          <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl z-20 max-h-[600px] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Email</h3>
              {count > 0 && (
                <button onClick={() => setCount(0)} className="text-sm font-medium" style={{ color: accentColor }}>
                  Mark all as read
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto">
              {count > 0 ? (
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {SAMPLE_EMAILS.map((email) => (
                    <div key={email.id} className="p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 cursor-pointer transition-colors" onClick={onToggle}>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full mt-2 shrink-0" style={{ backgroundColor: email.isRead ? "transparent" : accentColor }} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">{email.from}</p>
                          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mt-1 truncate">{email.subject}</p>
                          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2">{email.preview}</p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">{email.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Mail className="mx-auto mb-3 text-zinc-400 dark:text-zinc-600" size={48} />
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">No new emails</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
              <button className="w-full py-2 px-4 rounded-lg font-medium transition-all hover:shadow-md text-center" style={{ backgroundColor: accentColor, color: "white" }} onClick={() => { onToggle(); onViewAll(); }}>
                View All Emails
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
