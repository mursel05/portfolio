"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, ReactNode } from "react";

gsap.registerPlugin(ScrollTrigger);

let current: Lenis | null = null;

/** The page's Lenis instance (null before mount / after unmount), for programmatic scrolling. */
export const getLenis = () => current;

const LenisProvider = ({ children }: { children: ReactNode }) => {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      wheelMultiplier: 1,
      touchMultiplier: 1,
    });

    current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const rafCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);

    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(rafCallback);
      if (current === lenis) current = null;
      lenis.destroy();
    };
  }, []);

  return children;
};

export default LenisProvider;
