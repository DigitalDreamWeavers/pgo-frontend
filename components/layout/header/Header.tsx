"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSidebar } from "@/contexts/SidebarContext";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { HeaderProps } from "./types";
import { SidebarToggle } from "./SidebarToggle";
import { WelcomeUser } from "./WelcomeUser";
import { EmailsMenu } from "./EmailsMenu";
import { NotificationsMenu } from "./NotificationsMenu";
import { UserMenu } from "./UserMenu";
import { SmsCreditMenu } from "./SmsCreditMenu";

export function Header({ onSearchChange: _onSearchChange, searchQuery: _searchQuery }: HeaderProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationCount, setNotificationCount] = useState(3);
  const [showEmails, setShowEmails] = useState(false);
  const [emailCount, setEmailCount] = useState(5);
  const [user, setUser] = useState<any>(null);

  const router = useRouter();
  const { isMinimized, toggleMinimize } = useSidebar();
  const { accentColorValue, setAccentColor } = useAccentColor();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse user data", e);
      }
    }
  }, []);

  void _onSearchChange;
  void _searchQuery;

  const userEmail = user?.email || "";
  const userInitial = user?.first_name ? user.first_name[0].toUpperCase() : (user?.email ? user.email[0].toUpperCase() : "U");
  const userName = user ? `${user.first_name} ${user.last_name}` : "Guest";
  const roleLabel = user?.role || "Authorized User";

  async function handleLogout() {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/logout`, {
        method: "POST",
        credentials: "include", // Ensure cookie is sent for invalidation
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json",
        },
      });
    } catch (err) {
      console.error("Logout API call failed", err);
    } finally {
      localStorage.removeItem("user");
      router.push("/signin");
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-[#f8f8f8]/95 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800 print:hidden">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 py-4">
          <div className="flex items-center gap-4 flex-1">
            <SidebarToggle isMinimized={isMinimized} onToggle={toggleMinimize} />
            <WelcomeUser userName={userName} />
          </div>

          <div className="flex items-center gap-3">
            <SmsCreditMenu accentColor={accentColorValue} />

            <EmailsMenu
              isOpen={showEmails}
              onToggle={() => setShowEmails(!showEmails)}
              count={emailCount}
              setCount={setEmailCount}
              accentColor={accentColorValue}
              onViewAll={() => router.push("/mail")}
            />

            <NotificationsMenu
              isOpen={showNotifications}
              onToggle={() => setShowNotifications(!showNotifications)}
              count={notificationCount}
              setCount={setNotificationCount}
              accentColor={accentColorValue}
            />

            <UserMenu
              isOpen={showUserMenu}
              onToggle={() => setShowUserMenu(!showUserMenu)}
              userEmail={userEmail}
              userName={userName}
              roleLabel={roleLabel}
              userInitial={userInitial}
              accentColor={accentColorValue}
              setAccentColor={setAccentColor}
              onLogout={handleLogout}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
