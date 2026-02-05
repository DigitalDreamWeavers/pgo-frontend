"use client";

import React, { useState, useEffect } from "react";
import { ThemeToggle } from "../../common";
import { ChevronDown, LogOut } from "lucide-react";

interface UserMenuProps {
  isOpen: boolean;
  onToggle: () => void;
  userEmail: string;
  userName: string;
  roleLabel: string;
  userInitial: string;
  accentColor: string;
  setAccentColor: (hex: string) => void;
  onLogout: () => void;
}

export function UserMenu({ isOpen, onToggle, userEmail, userName, roleLabel, userInitial, accentColor, setAccentColor, onLogout, }: UserMenuProps) {
  const [hexInputValue, setHexInputValue] = useState<string>("");

  useEffect(() => {
    setHexInputValue(accentColor.toUpperCase());
  }, [accentColor]);

  return (
    <div className="relative">
      <button onClick={onToggle} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: accentColor }}>
          <span className="text-white font-medium text-sm">{userInitial}</span>
        </div>
        <span className="hidden sm:block text-sm font-medium text-zinc-900 dark:text-zinc-100">{userName || userEmail}</span>
        <ChevronDown size={16} className={`text-zinc-600 dark:text-zinc-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={onToggle} />
          <div className="absolute right-0 mt-2 w-56 bg-[#f8f8f8] dark:bg-zinc-800 rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-700 py-2 z-50">
            <div className="px-4 py-2 border-b border-zinc-200 dark:border-zinc-700">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{userName || userEmail}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{userEmail}</p>
              <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-tight mt-1">{roleLabel}</p>
            </div>

            <div className="border-b border-zinc-200 dark:border-zinc-700">
              <button onClick={onToggle} className="w-full px-4 py-2 flex items-center justify-between hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Accent Color</p>
                <ChevronDown size={16} className="text-zinc-500 dark:text-zinc-400 rotate-180" />
              </button>
              <div className="px-4 py-3 space-y-3">
                <label className="text-sm text-zinc-700 dark:text-zinc-400 uppercase tracking-wide block">Accent Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-12 h-12 rounded-lg border-2 border-zinc-300 dark:border-zinc-700 cursor-pointer transition-all hover:scale-105"
                    style={{ borderColor: accentColor }}
                    aria-label="Select accent color"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400" style={{ color: accentColor }}>
                        {accentColor.toUpperCase()}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={hexInputValue}
                      onChange={(e) => {
                        const value = e.target.value.toUpperCase();
                        if (/^#[0-9A-F]{0,6}$/i.test(value)) {
                          setHexInputValue(value);
                          if (value.length === 7 && /^#[0-9A-F]{6}$/i.test(value)) {
                            setAccentColor(value);
                          }
                        }
                      }}
                      onBlur={(e) => {
                        const value = e.target.value;
                        if (/^#[0-9A-F]{6}$/i.test(value)) {
                          setAccentColor(value);
                        } else {
                          setHexInputValue(accentColor.toUpperCase());
                        }
                        e.target.style.borderColor = accentColor + "40";
                      }}
                      className="w-full px-2 py-1 text-xs font-mono rounded border bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-offset-1 transition-colors"
                      style={{ borderColor: accentColor + "40" }}
                      placeholder="#15803D"
                      maxLength={7}
                      aria-label="Enter hex color code"
                      onFocus={(e) => { e.target.style.borderColor = accentColor; }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="border-b border-zinc-200 dark:border-zinc-700 px-4 py-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Theme</p>
                <ThemeToggle />
              </div>
            </div>

            <button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors">
              <div className="flex items-center gap-2">
                <LogOut size={16} />
                Sign Out
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
