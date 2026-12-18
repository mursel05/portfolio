"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

const BACK_MS = 2000;

/**
 * Swaps the tab title while the visitor is on another tab, greets them for a moment when they return,
 * then hands the title back to the page. The page title is captured at the moment they leave, so it is
 * always the current page's, and it is only restored if nothing else (a navigation) changed it meanwhile.
 */
export default function TabTitle() {
  const t = useTranslations("common");
  const away = t("tabAway");
  const back = t("tabBack");

  useEffect(() => {
    let saved: string | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const restore = () => {
      clearTimeout(timer);
      if (saved !== null && (document.title === away || document.title === back)) document.title = saved;
      saved = null;
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        clearTimeout(timer);
        // Leaving again during the greeting: keep the page title captured the first time.
        if (saved === null || document.title !== back) saved = document.title;
        document.title = away;
      } else if (saved !== null && document.title === away) {
        document.title = back;
        timer = setTimeout(restore, BACK_MS);
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      restore();
    };
  }, [away, back]);

  return null;
}
