"use client";

import SignInLeftPanel from "@/app/(auth)/(signin)/_components/SignInLeftPanel";
import SignUpForm from "@/app/(auth)/signup/_components/SignUpForm";
import { FloatingBackground } from "@/components/common/FloatingIcon";
import { useAccentColor } from "@/contexts/AccentColorContext";

export default function SignUp() {
    const { accentColorValue } = useAccentColor();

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
            {/* Dark overlay for better readability with accent glow */}
            <div className="absolute inset-0 bg-linear-to-br from-black/55 via-black/65 to-black/55" />
            <div
                className="absolute inset-0"
                style={{
                    background: `radial-gradient(45% 45% at 20% 25%, ${accentColorValue}33 0%, transparent 60%), radial-gradient(35% 35% at 80% 75%, ${accentColorValue}26 0%, transparent 70%)`,
                }}
            />

            {/* Floating background icons via framer-motion */}
            <FloatingBackground />

            {/* Container */}
            <div
                className="w-full max-w-6xl mx-auto flex flex-col md:flex-row rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden relative z-20 bg-white/85 dark:bg-zinc-900/85"
                style={{
                    boxShadow: `0 20px 70px -25px rgba(0,0,0,0.45), 0 0 0 1px ${accentColorValue}40`,
                }}
            >
                <SignInLeftPanel />
                <SignUpForm />
            </div>
        </main>
    );
}
