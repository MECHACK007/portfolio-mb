"use client";

import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from "react";

const LenisContext = createContext<RefObject<Lenis | null> | null>(null);

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    lenisRef.current = lenis;

    // Only run the frame loop while a smooth scroll is in progress, so an idle page costs nothing.
    let rafId = 0;
    const tick = (time: number) => {
      lenis.raf(time);
      rafId = lenis.isScrolling === "smooth" ? requestAnimationFrame(tick) : 0;
    };
    // Every smooth scroll (wheel or programmatic) goes through scrollTo.
    const scrollTo = lenis.scrollTo.bind(lenis);
    lenis.scrollTo = (...args) => {
      scrollTo(...args);
      if (rafId || lenis.isScrolling !== "smooth") return;
      lenis.time = 0; // forget the idle time, otherwise the first frame would jump
      rafId = requestAnimationFrame(tick);
    };

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Drop any in-flight smooth scroll when the route changes.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    lenis.stop();
    lenis.start();
  }, [pathname]);

  // Endless CSS animations keep the browser rendering even off screen: pause them there.
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        // Through the animation itself, not inline styles: those would break hydration.
        target.getAnimations().forEach((animation) => (isIntersecting ? animation.play() : animation.pause()));
      }
    });
    document
      .querySelectorAll(".animate-spin-slow, .animate-ping, .animate-pulse")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <LenisContext.Provider value={lenisRef}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LenisContext.Provider>
  );
}

export function useLenis() {
  return useContext(LenisContext);
}

/** Freezes page scroll (native + Lenis) while `locked` is true. */
export function useScrollLock(locked: boolean) {
  const lenisRef = useContext(LenisContext);

  useEffect(() => {
    if (!locked) return;
    const lenis = lenisRef?.current;
    const previous = document.body.style.overflow;

    lenis?.stop();
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
      lenis?.start();
    };
  }, [locked, lenisRef]);
}
