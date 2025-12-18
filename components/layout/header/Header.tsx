"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSidebar } from "@/contexts/SidebarContext";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { HeaderProps } from "./types";
import { SidebarToggle } from "./SidebarToggle";
import { WelcomeUser } from "./WelcomeUser";
import { EmailsMenu } from "./EmailsMenu";
import { NotificationsMenu } from "./NotificationsMenu";
import { UserMenu } from "./UserMenu";

export function Header({ onSearchChange: _onSearchChange, searchQuery: _searchQuery }: HeaderProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationCount, setNotificationCount] = useState(3);
  const [showEmails, setShowEmails] = useState(false);
  const [emailCount, setEmailCount] = useState(5);

  const router = useRouter();
  const { isMinimized, toggleMinimize } = useSidebar();
  const { accentColorValue, setAccentColor } = useAccentColor();
  const { signOut } = useAuthActions();

  void _onSearchChange;
  void _searchQuery;

  const userInfo = useQuery(api.rbac.getCurrentUser, {});
  const userEmail = userInfo?.email ?? "";
  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : "U";
  const userName = useMemo(() => (userEmail ? userEmail.split("@")[0] : "User"), [userEmail]);
  const userRole = userInfo?.role ?? null;
  const roleLabel = useMemo(() => (userRole ? `${userRole.charAt(0).toUpperCase()}${userRole.slice(1)}` : "User"), [userRole]);

  async function handleLogout() {
    await signOut();
    router.push("/signin");
  }

  return (
    <header className="sticky top-0 z-30 bg-[#f8f8f8]/95 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 py-4">
          <div className="flex items-center gap-4 flex-1">
            <SidebarToggle isMinimized={isMinimized} onToggle={toggleMinimize} />
            <WelcomeUser userName={userName} />
          </div>

          <div className="flex items-center gap-3">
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
