"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSidebar } from "@/contexts/SidebarContext";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { User } from "@/types/user";
import { SidebarToggle } from "./SidebarToggle";
import { WelcomeUser } from "./WelcomeUser";
import { EmailsMenu } from "./EmailsMenu";
import { NotificationsMenu } from "./NotificationsMenu";
import { UserMenu } from "./UserMenu";
import { SmsCreditMenu } from "./SmsCreditMenu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Button } from "../../ui/button";
import { LogOut, AlertTriangle } from "lucide-react";

export function Header() {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationCount, setNotificationCount] = useState(3);
  const [showEmails, setShowEmails] = useState(false);
  const [emailCount, setEmailCount] = useState(5);
  const [user, setUser] = useState<User | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const router = useRouter();
  const { isMinimized, toggleMinimize } = useSidebar();
  const { accentColorValue, setAccentColor } = useAccentColor();

  useEffect(() => {
    // 1. Check local storage first for immediate UI feedback
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse user data", e);
      }
    }

    // 2. Fetch latest user data from backend to ensure synchronization
    async function fetchUser() {
      try {
        const res = await fetch("/api/me", {
          credentials: "include",
          headers: {
            "Accept": "application/json",
          },
        });
        if (res.ok) {
          const data = await res.json();
          const userData = data.user || data;
          if (userData && userData.email) {
            setUser(userData);
            localStorage.setItem("user", JSON.stringify(userData));
          }
        }
      } catch (err) {
        console.error("Failed to fetch current user", err);
      }
    }

    fetchUser();
  }, []);


  const userEmail = user?.email || "";
  const userInitial = user?.first_name ? user.first_name[0].toUpperCase() : (user?.email ? user.email[0].toUpperCase() : "U");
  const userName = user ? `${user.first_name} ${user.last_name}` : "Guest";
  const roleLabel = user?.role || "Authorized User";

  async function handleLogout() {
    try {
      // Clear local state first
      localStorage.removeItem("user");

      // Redirect to Global Sign-in logout (which clears both session and cookie)
      const signinLogoutUrl = new URL(process.env.NEXT_PUBLIC_SIGNIN_URL || 'http://localhost:8001/login');
      signinLogoutUrl.pathname = '/logout';

      // Navigate to the logout endpoint on the sign-in domain
      window.location.href = signinLogoutUrl.toString();
    } catch (err) {
      console.error("Logout redirection failed", err);
      // Fallback
      router.push("/");
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-[#f8f8f8]/95 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800 print:hidden">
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
              onLogout={() => {
                setShowUserMenu(false);
                setShowLogoutConfirm(true);
              }}
            />
          </div>
        </div>
      </div>

      <Dialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl">Confirm logout</DialogTitle>
            <DialogDescription className="text-zinc-600 dark:text-zinc-400">
              Are you sure you want to log out? You will need to sign in again to access protected features.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex gap-3 sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setShowLogoutConfirm(false)}
              className="px-6 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
            >
              Cancel
            </Button>
            <Button
              onClick={handleLogout}
              className="px-6 bg-[#057a1b] hover:bg-[#046316] text-white border-none rounded-lg font-medium"
            >
              Yes, log me out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
