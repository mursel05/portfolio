"use client";

import { useEffect } from "react";
import { playClick } from "@/lib/sound";

const INTERACTIVE = "a, button, [role='button'], summary, label, select";

/** Plays a soft tick when a link or button is pressed (primary button / touch only). */
export default function ClickSound() {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if ((e.target as Element | null)?.closest(INTERACTIVE)) playClick();
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  return null;
}
