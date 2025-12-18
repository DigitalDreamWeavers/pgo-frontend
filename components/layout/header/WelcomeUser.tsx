"use client";

import React from "react";

export function WelcomeUser({ userName }: { userName: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-sm text-zinc-600 dark:text-zinc-400">Welcome back,</span>
      <span className="text-lg font-semibold text-zinc-900 dark:text-zinc-100" style={{ fontFamily: "var(--font-cinzel), serif" }}>
        {userName || "User"}
      </span>
    </div>
  );
}
