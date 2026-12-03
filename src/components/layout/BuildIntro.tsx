"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useTranslations } from "next-intl";

/**
 * First-visit intro: a swarm of "agent" cursors draws wireframe boxes over the hero and the real
 * content fades in inside each box (inspired by saai.pro's agentic build).
 *
 * Elements opt in with `data-build="<order>"`. The inline script in the locale layout sets
 * `<html data-intro="running">` before first paint (home page, once per session, no reduced motion),
 * and CSS hides opted-in elements while that flag is set. A CSS failsafe reveals everything after 8s
 * even if this component never runs. Any scroll, key or tap skips straight to the finished page.
 */

const COLORS = ["#FF5C5C", "#FFB547", "#4CD07D", "#3FA9F5", "#A178FF", "#FF6FD8", "#2FD3C6", "#F3F0EC"];
const BOX = "#3FA9F5";
const STEP = 0.22; // seconds between agents starting their next element

const CURSOR_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5 11 21l2.6-7.6L21 10.6z" fill="currentColor" stroke="#0A0A0A" stroke-width="1.4" stroke-linejoin="round"/></svg>';

function makeCursor(color: string, i: number) {
  const el = document.createElement("div");
  el.className = "absolute left-0 top-0 flex items-start gap-1 will-change-transform";
  el.style.color = color;
  el.innerHTML = `${CURSOR_SVG}<span class="mt-3.5 rounded-sm px-1 py-px font-mono text-[10px] leading-[14px] text-[#0A0A0A]" style="background:${color}">agent-${String(i + 1).padStart(2, "0")}</span>`;
  return el;
}

function makeBox() {
  const el = document.createElement("div");
  el.className = "absolute left-0 top-0 will-change-[width,height]";
  el.style.border = `1px solid ${BOX}`;
  el.style.background = "rgba(63,169,245,0.06)";
  const handle = (pos: string) =>
    `<span class="absolute size-1.5 bg-white" style="border:1px solid ${BOX};${pos}"></span>`;
  el.innerHTML =
    handle("left:-4px;top:-4px") +
    handle("right:-4px;top:-4px") +
    handle("left:-4px;bottom:-4px") +
    handle("right:-4px;bottom:-4px") +
    `<span data-size class="absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-sm px-1 font-mono text-[10px] leading-[14px] text-white" style="background:${BOX}">0 × 0</span>`;
  return el;
}

/**
 * Box that hugs what's actually drawn: the union of the element's contents (text lines, images)
 * rather than its block box, grown to the glyph height where line-height is tighter than the font
 * (the hero h1 runs a 5rem line box on a ~15vw font).
 */
function contentRect(el: HTMLElement) {
  let r = el.getBoundingClientRect();
  const chars = el.querySelectorAll<HTMLElement>(".letter-rise-char");
  const lines = el.querySelectorAll<HTMLElement>(".letter-rise-line");
  if (chars.length && lines.length) {
    // LetterRise text: lines are full-width blocks and letters are shifted down while they wait,
    // so take the horizontal extent from the letters and the vertical extent from the lines.
    const xs = [...chars].map((c) => c.getBoundingClientRect()).filter((b) => b.width > 0);
    const ys = [...lines].map((l) => l.getBoundingClientRect()).filter((b) => b.height > 0);
    const left = Math.min(...xs.map((b) => b.left));
    const top = Math.min(...ys.map((b) => b.top));
    r = new DOMRect(left, top, Math.max(...xs.map((b) => b.right)) - left, Math.max(...ys.map((b) => b.bottom)) - top);
  } else if (el.textContent?.trim()) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rr = range.getBoundingClientRect();
    if (rr.width && rr.height) r = rr;
  }
  const { left: x, width: w } = r;
  let { top: y, height: h } = r;

  const glyph = parseFloat(getComputedStyle(el).fontSize) * 0.92;
  if (glyph > h) {
    y -= (glyph - h) / 2;
    h = glyph;
  }
  return { x, y, w, h };
}

/**
 * Typing: an element's characters start hidden and are revealed one by one behind a caret.
 * LetterRise text reuses its split letters; plain text nodes are split into spans for the duration
 * and the original nodes are put back afterwards (React keeps owning the same DOM).
 */
type Typer = { units: HTMLElement[]; caret: HTMLSpanElement; restore: () => void };

function prepareTyping(el: HTMLElement): Typer | null {
  const caret = document.createElement("span");
  caret.className = "build-caret";
  caret.setAttribute("aria-hidden", "true");

  const letters = [...el.querySelectorAll<HTMLElement>(".letter-rise-char")].filter(
    (c) => c.getClientRects().length > 0,
  );
  if (letters.length) {
    letters.forEach((c) => (c.style.visibility = "hidden"));
    return {
      units: letters,
      caret,
      restore: () => {
        caret.remove();
        letters.forEach((c) => (c.style.visibility = ""));
      },
    };
  }

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) {
    const n = walker.currentNode as Text;
    if (n.data.trim()) nodes.push(n);
  }
  if (!nodes.length) return null;

  const units: HTMLElement[] = [];
  const swaps: [Text, HTMLSpanElement][] = [];
  for (const node of nodes) {
    const wrap = document.createElement("span");
    for (const ch of node.data) {
      const s = document.createElement("span");
      s.textContent = ch;
      s.style.visibility = "hidden";
      wrap.append(s);
      units.push(s);
    }
    node.replaceWith(wrap);
    swaps.push([node, wrap]);
  }
  let restored = false;
  return {
    units,
    caret,
    restore: () => {
      if (restored) return;
      restored = true;
      caret.remove();
      swaps.forEach(([node, wrap]) => wrap.replaceWith(node));
    },
  };
}

/** Reveals the characters at typing speed; the agent's cursor follows the caret. */
function typeTimeline(t: Typer, cursor: HTMLElement) {
  const n = t.units.length;
  const per = Math.min(0.06, Math.max(0.012, 1.1 / n));
  const tt = gsap.timeline();
  t.units.forEach((u, i) =>
    tt.call(
      () => {
        u.style.visibility = "visible";
        u.after(t.caret);
        const r = t.caret.getBoundingClientRect();
        gsap.to(cursor, { x: r.right + 3, y: r.bottom - 6, duration: per * 2, ease: "none", overwrite: "auto" });
      },
      undefined,
      i * per,
    ),
  );
  tt.call(() => t.caret.remove(), undefined, n * per + 0.45);
  return tt;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export default function BuildIntro() {
  const t = useTranslations("intro");
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    const layer = layerRef.current;
    if (html.dataset.intro !== "running" || !root || !layer) return;

    const all = [...document.querySelectorAll<HTMLElement>("[data-build]")].sort(
      (a, b) => Number(a.dataset.build) - Number(b.dataset.build),
    );
    const instant = all.filter((el) => el.dataset.buildInstant !== undefined);
    const targets = all.filter((el) => !instant.includes(el));
    const total = all.length;
    let built = 0;
    let done = false;
    const setCount = () => {
      if (countRef.current) countRef.current.textContent = `${built}/${total}`;
    };
    setCount();

    const reveal = (el: HTMLElement) => {
      if (el.dataset.revealed) return;
      el.dataset.revealed = "1";
      gsap.to(el, { opacity: 1, duration: 0.15, ease: "power1.out" });
      el.dispatchEvent(new CustomEvent("build:reveal"));
      built += 1;
      setCount();
    };

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cursors = COLORS.map((c, i) => {
      const el = makeCursor(c, i);
      layer.append(el);
      gsap.set(el, { x: vw / 2 + rand(-140, 140), y: vh / 2 + rand(-90, 90) });
      return el;
    });

    const typers = new Map<HTMLElement, Typer>();
    targets.forEach((el) => {
      const typer = prepareTyping(el);
      if (typer) typers.set(el, typer);
    });

    const finish = () => {
      if (done) return;
      done = true;
      tl.kill();
      typers.forEach((typer) => typer.restore());
      try {
        sessionStorage.setItem("intro-seen", "1");
      } catch {
        /* private mode: the intro may replay, which is harmless */
      }
      all.forEach(reveal);
      gsap.to(root, {
        opacity: 0,
        duration: 0.35,
        ease: "power1.out",
        onComplete: () => {
          delete html.dataset.intro;
          gsap.set(all, { clearProps: "opacity,scale,filter" });
          layer.replaceChildren();
          window.dispatchEvent(new Event("intro:done"));
        },
      });
    };

    const tl = gsap.timeline({ onComplete: finish });
    if (process.env.NODE_ENV !== "production") {
      // Dev-only tuning aid: /?intro-speed=0.2 plays the intro at 20% speed.
      const speed = Number(new URLSearchParams(location.search).get("intro-speed"));
      if (speed > 0) tl.timeScale(speed);
    }

    instant.forEach((el) => {
      el.dataset.revealed = "1";
      el.dispatchEvent(new CustomEvent("build:reveal"));
      tl.fromTo(
        el,
        { opacity: 0, scale: 1.06, filter: "blur(8px)" },
        { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.1, ease: "power2.out" },
        0,
      ).call(
        () => {
          built += 1;
          setCount();
        },
        undefined,
        0.4,
      );
    });
    const lead = instant.length ? 0.8 : 0;

    // 1. agents spawn and swarm around the centre
    tl.from(cursors, { opacity: 0, scale: 0.4, duration: 0.3, stagger: 0.03, ease: "back.out(2)" }, lead);
    cursors.forEach((c) =>
      tl.to(c, { x: vw / 2 + rand(-220, 220), y: vh / 2 + rand(-140, 140), duration: 0.7, ease: "sine.inOut" }, lead + 0.1),
    );

    // 2. each element: an agent flies to its corner, drags out a box, the content appears inside
    targets.forEach((el, i) => {
      const r = contentRect(el);
      const c = cursors[i % cursors.length];
      const box = makeBox();
      const size = box.querySelector<HTMLElement>("[data-size]")!;
      layer.append(box);
      gsap.set(box, { x: r.x, y: r.y, width: 0, height: 0, opacity: 0 });

      const at = lead + 0.75 + i * STEP;
      tl.to(c, { x: r.x, y: r.y, duration: 0.35, ease: "power2.inOut" }, at)
        .set(box, { opacity: 1 }, at + 0.35)
        .to(
          box,
          {
            width: r.w,
            height: r.h,
            duration: 0.45,
            ease: "power2.inOut",
            onUpdate: () => {
              size.textContent = `${Math.round(Number(gsap.getProperty(box, "width")))} × ${Math.round(Number(gsap.getProperty(box, "height")))}`;
            },
          },
          at + 0.35,
        )
        .to(c, { x: r.x + r.w, y: r.y + r.h, duration: 0.45, ease: "power2.inOut" }, at + 0.35)
        .add(() => reveal(el), at + 0.8);

      // text is typed out by the same agent; the box fades once its content is written
      const typer = typers.get(el);
      const typing = typer ? typeTimeline(typer, c) : null;
      if (typing) tl.add(typing, at + 0.85);
      tl.to(box, { opacity: 0, duration: 0.35 }, at + 0.85 + (typing ? typing.duration() - 0.3 : 0.2));
    });

    // 3. agents leave
    tl.to(cursors, { opacity: 0, y: "+=24", duration: 0.35, stagger: 0.02, ease: "power1.in" }, ">-0.15");

    const skip = () => finish();
    const opts: AddEventListenerOptions = { passive: true, once: true };
    window.addEventListener("wheel", skip, opts);
    window.addEventListener("touchstart", skip, opts);
    window.addEventListener("keydown", skip, { once: true });
    const btn = skipRef.current;
    btn?.addEventListener("click", skip);

    return () => {
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchstart", skip);
      window.removeEventListener("keydown", skip);
      btn?.removeEventListener("click", skip);
      if (done) return;
      // React Strict Mode (dev) unmounts and remounts once: reset quietly so the remount replays.
      // Only finish for real if the overlay actually left the page (e.g. client-side navigation).
      tl.kill();
      typers.forEach((typer) => typer.restore());
      layer.replaceChildren();
      all.forEach((el) => delete el.dataset.revealed);
      gsap.set(all, { clearProps: "opacity,scale,filter" });
      setTimeout(() => {
        if (!root.isConnected) {
          try {
            sessionStorage.setItem("intro-seen", "1");
          } catch {
            /* ignore */
          }
          delete html.dataset.intro;
          all.forEach((el) => el.dispatchEvent(new CustomEvent("build:reveal")));
        }
      }, 0);
    };
  }, []);

  return (
    <div ref={rootRef} className="build-intro pointer-events-none fixed inset-0 z-[200]">
      <div ref={layerRef} aria-hidden className="absolute inset-0 overflow-hidden" />
      <div
        className="pointer-events-auto absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full border border-white/10 bg-[#141414]/90 py-1.5 pl-3 pr-1.5 font-mono text-[11px] text-[#F3F0EC] backdrop-blur md:bottom-7">
        <span aria-hidden className="flex -space-x-1">
          {COLORS.slice(0, 5).map((c) => (
            <span key={c} className="size-2.5 rounded-full ring-1 ring-[#141414]" style={{ background: c }} />
          ))}
        </span>
        <span>
          {COLORS.length} {t("agents")} · <span ref={countRef}>0/0</span> {t("layers")}
        </span>
        <button
          ref={skipRef}
          type="button"
          className="cursor-pointer rounded-full bg-[#F3F0EC] px-2.5 py-1 font-sans text-[11px] font-semibold text-[#0A0A0A] transition-opacity hover:opacity-80">
          {t("skip")}
        </button>
      </div>
    </div>
  );
}
