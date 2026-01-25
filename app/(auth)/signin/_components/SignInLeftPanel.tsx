"use client";

import { FloatingIcon } from "@/components/common/FloatingIcon";
import Image from "next/image";
import { FileText, Star, ShieldCheck, Building2 } from "lucide-react";
import { motion } from 'framer-motion';

export default function SignInLeftPanel() {
  return (
    <div className="hidden md:flex md:w-1/2 relative overflow-hidden bg-white dark:bg-zinc-900 flex-col items-start p-8">
      {/* Logos */}
      <div className="flex items-center gap-2 mb-8 w-full">
        <Image src="/logo.png" alt="Logo" width={48} height={48} className="h-12 w-auto object-contain" />
        <Image src="/y.png" alt="Y Logo" width={48} height={48} className="h-12 w-auto object-contain" />
      </div>

      <div className="shrink-0 mb-1 w-full flex justify-center relative">
        {/* Floating elements around the image */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top Left - Document Icon */}
          <FloatingIcon position="top-8 left-8" className="w-8 h-8" opacityClassName="opacity-20 dark:opacity-10" duration={6}>
            <FileText className="w-full h-full text-zinc-700 dark:text-zinc-300" strokeWidth={1.5} />
          </FloatingIcon>

          {/* Top Right - Star Icon */}
          <FloatingIcon position="top-6 right-6" className="w-10 h-10" opacityClassName="opacity-20 dark:opacity-10" duration={5} delay={0.3}>
            <Star className="w-full h-full text-zinc-700 dark:text-zinc-300" strokeWidth={1.5} />
          </FloatingIcon>

          {/* Bottom Left - Shield Icon */}
          <FloatingIcon position="bottom-8 left-6" className="w-9 h-9" opacityClassName="opacity-20 dark:opacity-10" duration={6.5} delay={0.2}>
            <ShieldCheck className="w-full h-full text-zinc-700 dark:text-zinc-300" strokeWidth={1.5} />
          </FloatingIcon>

          {/* Bottom Right - Building Icon */}
          <FloatingIcon position="bottom-6 right-8" className="w-8 h-8" opacityClassName="opacity-20 dark:opacity-10" duration={5.8} delay={0.6}>
            <Building2 className="w-full h-full text-zinc-700 dark:text-zinc-300" strokeWidth={1.5} />
          </FloatingIcon>

          {/* Left Middle - Circle */}
          <FloatingIcon position="top-1/2 left-4 -translate-y-1/2" duration={7} floatY={8}>
            <div className="w-6 h-6 rounded-full border-2 border-zinc-400 dark:border-zinc-600 opacity-30 dark:opacity-20" />
          </FloatingIcon>

          {/* Right Middle - Circle */}
          <FloatingIcon position="top-1/2 right-4 -translate-y-1/2" duration={5} floatY={6} delay={0.2}>
            <div className="w-8 h-8 rounded-full border-2 border-zinc-400 dark:border-zinc-600 opacity-30 dark:opacity-20" />
          </FloatingIcon>
        </div>

        <motion.div className="relative z-10 depth-of-field-container" whileHover={{ scale: 1.1 }}>
          <Image
            src="/cy (2).png"
            alt="Profile"
            width={400}
            height={400}
            className="max-w-full max-h-[400px] object-contain relative z-10"
            style={{ filter: "drop-shadow(0 25px 50px rgba(0, 0, 0, 0.15))" }}
            priority
          />
        </motion.div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6">
        <div className="text-center">
          <blockquote className="text-xl md:text-2xl font-medium text-zinc-700 dark:text-zinc-300 mb-4 italic">
            &quot;Building a better tomorrow for Tarlac, one system at a timeeeeeeeeeeeeeeeee.&quot;
          </blockquote>
          <p className="text-sm md:text-base text-zinc-500 dark:text-zinc-400">— Gov. Christian Yap</p>
        </div>
      </div>
    </div>
  );
}
