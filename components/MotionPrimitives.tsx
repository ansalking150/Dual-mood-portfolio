"use client";

import type { ReactNode } from "react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}

interface HeroItemProps {
  children: ReactNode;
  index?: number;
  className?: string;
}

/** Hero load reveal: 16px rise, 80ms stagger, 480ms duration; opacity-only under reduced motion */
export function HeroItem({ children, index = 0, className }: HeroItemProps) {
  const reduced = useReducedMotion();

  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.48,
        delay: index * 0.08,
        ease: EASE_OUT,
      }}
    >
      {children}
    </m.div>
  );
}

interface RevealProps {
  children: ReactNode;
  delayIndex?: number;
  className?: string;
}

/** Scroll reveal: 20px rise, 400ms duration, 60ms stagger within group, once at 18% visibility */
export function Reveal({ children, delayIndex = 0, className }: RevealProps) {
  const reduced = useReducedMotion();

  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: 0.4,
        delay: delayIndex * 0.06,
        ease: EASE_OUT,
      }}
    >
      {children}
    </m.div>
  );
}
