"use client";

import { FloatingIcon } from "@/components/common/FloatingIcon";
import Image from "next/image";
import { FileText, Star, ShieldCheck, Building2, Quote } from "lucide-react";

export default function SignInLeftPanel() {
  return (
    <div className="hidden md:flex md:w-1/2 relative overflow-hidden bg-zinc-900 flex-col group">
      {/* Background Image with Zoom Effect */}
      <div
        className="absolute inset-0 z-0 transition-transform duration-[20000ms] ease-out group-hover:scale-110"
        style={{
          backgroundImage: `url('/outline_b1 (1).jpg')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      {/* Multi-layered Premium Overlays */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-zinc-950 via-zinc-900/60 to-transparent" />
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-emerald-950/40 via-transparent to-transparent" />

      {/* Decorative Orbs for Atmospheric Depth */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute top-1/2 -right-24 w-64 h-64 bg-emerald-600/5 rounded-full blur-3xl animate-float-medium" />

      {/* Content Container */}
      <div className="relative z-20 flex flex-col w-full h-full p-10 lg:p-12">
        {/* Top Section: Logos */}
        <div className="flex flex-col space-y-6 animate-fade-in-up justify-center items-center">
          <div className="flex items-center gap-4 p-4 rounded-2xl w-fit">
            <Image
              src="/logo.png"
              alt="Tarlac Official Seal"
              width={200}
              height={200}
              className="h-24 w-auto object-contain drop-shadow-lg"
            />
            <Image
              src="/y.png"
              alt="Yap Logo"
              width={200}
              height={200}
              className="h-24 w-auto object-contain drop-shadow-lg"
            />
          </div>
        </div>

        {/* Hero Text / Spacer */}
        <div className="mt-auto mb-10 space-y-4 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          {/* Hero text can go here if needed */}
        </div>

        {/* Bottom Section: Quote Card */}
        <div
          className="mt-6 p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl animate-fade-in-up relative overflow-hidden"
          style={{ animationDelay: '400ms' }}
        >
          {/* Large Background Quote Icon */}
          <Quote className="absolute -top-4 -right-4 w-24 h-24 text-white/5 rotate-12" />

          <div className="relative z-10">
            <blockquote className="text-xl font-medium text-white italic leading-relaxed">
              "Building a better tomorrow for Tarlac, one system at a time."
            </blockquote>

            <div className="mt-4 flex items-center gap-3">
              <div className="h-8 w-[2px] bg-emerald-500 rounded-full" />
              <div>
                <p className="text-white font-bold leading-none">Gov. Christian Yap</p>
                <p className="text-zinc-400 text-xs mt-1">Provincial Governor</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Floating Elements */}
      <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
        <FloatingIcon position="top-[30%] right-[15%]" className="w-10 h-10" opacityClassName="opacity-10" duration={8}>
          <FileText className="text-white" strokeWidth={1} />
        </FloatingIcon>
        <FloatingIcon position="bottom-[40%] left-[10%]" className="w-12 h-12" opacityClassName="opacity-10" duration={10} delay={1}>
          <Star className="text-white" strokeWidth={1} />
        </FloatingIcon>
      </div>
    </div>
  );
}
