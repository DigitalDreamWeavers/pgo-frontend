"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { PropsWithChildren } from "react";
import { FileText, ShieldCheck, Building2, Stamp, Star } from "lucide-react";

type FloatingIconProps = PropsWithChildren<{
  className?: string;
  /** Tailwind positioning like "top-10 left-10"; component is absolute */
  position?: string;
  /** Vertical travel in pixels */
  floatY?: number;
  /** Animation duration in seconds */
  duration?: number;
  /** Initial delay in seconds */
  delay?: number;
  /** Optional opacity utility classes */
  opacityClassName?: string;
}>;

export function FloatingIcon({
  className,
  position,
  floatY = 12,
  duration = 4,
  delay = 0,
  opacityClassName,
  children,
}: FloatingIconProps) {
  return (
    <motion.div
      className={clsx("absolute", position, opacityClassName, className)}
      initial={{ y: 0 }}
      animate={{ y: [0, -floatY, 0] }}
      transition={{ duration, ease: "easeInOut", repeat: Infinity, delay }}
    >
      {children}
    </motion.div>
  );
}

type FloatingBackgroundProps = {
  /** Ensures the layer doesn't block clicks */
  className?: string;
};

export function FloatingBackground({ className }: FloatingBackgroundProps) {
  return (
    <div className={clsx("absolute inset-0 pointer-events-none z-0", className)}>
      {/* Document Icon */}
      <FloatingIcon position="top-20 left-10" className="w-12 h-12" opacityClassName="opacity-10 dark:opacity-5" duration={6}>
        <FileText className="w-full h-full text-white" strokeWidth={1.5} />
      </FloatingIcon>

      {/* Shield Icon */}
      <FloatingIcon position="top-32 right-16" className="w-10 h-10" opacityClassName="opacity-10 dark:opacity-5" duration={5} delay={0.4}>
        <ShieldCheck className="w-full h-full text-white" strokeWidth={1.5} />
      </FloatingIcon>

      {/* Building Icon */}
      <FloatingIcon position="bottom-40 left-16" className="w-14 h-14" opacityClassName="opacity-10 dark:opacity-5" duration={6.5} delay={0.2}>
        <Building2 className="w-full h-full text-white" strokeWidth={1.5} />
      </FloatingIcon>

      {/* Stamp Icon */}
      <FloatingIcon position="bottom-32 right-20" className="w-11 h-11" opacityClassName="opacity-10 dark:opacity-5" duration={5.8} delay={0.6}>
        <Stamp className="w-full h-full text-white" strokeWidth={1.5} />
      </FloatingIcon>

      {/* Circles */}
      <FloatingIcon position="top-1/4 right-1/4" duration={7} floatY={10}>
        <div className="w-16 h-16 rounded-full border border-white/10 dark:border-white/5" />
      </FloatingIcon>
      <FloatingIcon position="bottom-1/3 left-1/3" duration={5.5} floatY={8} delay={0.3}>
        <div className="w-12 h-12 rounded-full border border-white/10 dark:border-white/5" />
      </FloatingIcon>

      {/* Document Icon 2 */}
      <FloatingIcon position="top-1/2 right-12" className="w-9 h-9" opacityClassName="opacity-10 dark:opacity-5" duration={6.2} delay={0.5}>
        <FileText className="w-full h-full text-white" strokeWidth={1.5} />
      </FloatingIcon>

      {/* Star Icon */}
      <FloatingIcon position="bottom-20 left-1/4" className="w-10 h-10" opacityClassName="opacity-10 dark:opacity-5" duration={5.2} delay={0.2}>
        <Star className="w-full h-full text-white" strokeWidth={1.5} />
      </FloatingIcon>
    </div>
  );
}
