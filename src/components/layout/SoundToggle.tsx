"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { isSoundOn, setSoundOn, subscribeSound } from "@/lib/sound";

export default function SoundToggle({ className = "" }: { className?: string }) {
  const t = useTranslations("nav");
  const on = useSyncExternalStore(subscribeSound, isSoundOn, () => true);

  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setSoundOn(!on)}
      className={`cursor-pointer transition-opacity duration-300 hover:opacity-60 ${className}`}>
      {on ? t("soundOn") : t("soundOff")}
    </button>
  );
}
