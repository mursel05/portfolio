import gsap from "gsap";
import { getLenis } from "@/lib/lenis";

/**
 * "Back to top" as a grappling hook: the button's arrow shoots up on a rope, catches the top edge,
 * pulls the page (the hero comes down to the visitor), then the rope reels in and the hook drops away.
 * Reduced motion: plain jump to the top.
 */

const HOOK_SVG =
  '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M12 22V3"/><path d="M6.5 8.5 12 3l5.5 5.5"/>' +
  '<path d="M6.5 8.5v2.2a2.3 2.3 0 0 0 2.3 2.3"/><path d="M17.5 8.5v2.2a2.3 2.3 0 0 1-2.3 2.3"/></svg>';

const HOOK = 26; // px, rendered hook size
const TOP = 14; // px from the viewport top where the hook catches
const PULL = 1.4; // seconds of scroll

let busy = false;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function scrollToTop(duration: number, onComplete?: () => void) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(0, { duration, easing: easeInOutCubic, lock: true, force: true, onComplete: () => onComplete?.() });
  } else {
    window.scrollTo({ top: 0, behavior: duration ? "smooth" : "auto" });
    if (onComplete) setTimeout(onComplete, duration * 1000);
  }
}

export function hookToTop(origin: Element | null) {
  if (busy) return;
  if (!origin || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    scrollToTop(0);
    return;
  }
  busy = true;

  const r = origin.getBoundingClientRect();
  const x = r.left + r.width / 2;
  // tip = top of the hook; the rope runs from the hook's shaft end down to the anchor (the button)
  const state = { tip: r.top, anchor: r.bottom, opacity: 1 };

  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;z-index:300;pointer-events:none;mix-blend-mode:difference;color:#fff";
  const rope = document.createElement("div");
  rope.style.cssText = `position:absolute;left:${x - 0.75}px;top:0;width:1.5px;background:currentColor;transform-origin:top`;
  const hook = document.createElement("div");
  hook.style.cssText = `position:absolute;left:${x - HOOK / 2}px;top:0;width:${HOOK}px;height:${HOOK}px;will-change:transform`;
  hook.innerHTML = HOOK_SVG;
  layer.append(rope, hook);
  document.body.append(layer);

  const prevVisibility = (origin as HTMLElement).style.visibility;
  (origin as HTMLElement).style.visibility = "hidden";

  const draw = () => {
    const ropeTop = state.tip + HOOK - 3;
    hook.style.transform = `translateY(${state.tip}px)`;
    hook.style.opacity = String(state.opacity);
    rope.style.transform = `translateY(${ropeTop}px)`;
    rope.style.height = `${Math.max(0, state.anchor - ropeTop)}px`;
    rope.style.opacity = String(state.opacity);
  };
  draw();

  const cleanup = () => {
    layer.remove();
    (origin as HTMLElement).style.visibility = prevVisibility;
    busy = false;
  };

  // 1) shoot and catch
  gsap
    .timeline({ onUpdate: draw })
    .to(state, { tip: TOP, duration: 0.5, ease: "power3.out" })
    .to(state, { tip: TOP - 6, duration: 0.07, ease: "power1.out" })
    .to(state, { tip: TOP, duration: 0.22, ease: "back.out(3)" })
    // the rope goes taut down to the bottom edge, where the visitor "holds" it
    .to(state, { anchor: window.innerHeight, duration: 0.25, ease: "power2.out" }, "<")
    .add(() => {
      // 2) pull: the page comes down to the visitor while the rope stays taut
      scrollToTop(PULL, () => {
        // 3) reel in and let go
        gsap
          .timeline({ onUpdate: draw, onComplete: cleanup })
          .to(state, { anchor: TOP + HOOK, duration: 0.4, ease: "power2.in" })
          .to(state, { tip: TOP - 30, opacity: 0, duration: 0.3, ease: "power2.in" });
      });
    });
}
