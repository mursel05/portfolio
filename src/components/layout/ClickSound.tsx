"use client";

import { useEffect } from "react";
import { playClick, unlockAudio } from "@/lib/sound";

const INTERACTIVE = "a, button, [role='button'], summary, label, select";

/**
 * Plays a soft tick when a link or button is pressed (primary button / touch only). Any first click,
 * tap or key press anywhere also unlocks audio silently, so scroll/hover notes can play afterwards.
 */
export default function ClickSound() {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if ((e.target as Element | null)?.closest(INTERACTIVE)) playClick();
      else unlockAudio();
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  return null;
}
