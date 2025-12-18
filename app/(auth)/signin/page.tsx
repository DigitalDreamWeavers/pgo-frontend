"use client";

import SignInLeftPanel from "@/components/auth/SignInLeftPanel";
import SignInForm from "@/components/auth/SignInForm";
import { FloatingBackground } from "@/components/common/FloatingIcon";

export default function SignIn() {
  return (
    <main
      className="min-h-dvh flex items-center justify-center p-4 sm:p-6 md:p-8 relative overflow-hidden"
      style={{
        backgroundImage: `url('/b1.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Dark overlay for better readability */}
      <div className="absolute inset-0 bg-linear-to-br from-black/50 via-black/60 to-black/50" />

      {/* Floating background icons via framer-motion */}
      <FloatingBackground />

      {/* Container */}
      <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden relative z-20">
        <SignInLeftPanel />
        <SignInForm />
      </div>
    </main>
  );
}
