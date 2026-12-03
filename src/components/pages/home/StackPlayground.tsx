"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import LetterRise from "@/components/ui/LetterRise";
import { playNote, noteAt } from "@/lib/sound";

type Tone = "dark" | "light" | "grey";

const items: readonly { label: string; size: number; tone: Tone }[] = [
  { label: "Next.js", size: 1.25, tone: "dark" },
  { label: "NestJS", size: 1.2, tone: "dark" },
  { label: "PostgreSQL", size: 1.15, tone: "light" },
  { label: "TypeScript", size: 1.15, tone: "dark" },
  { label: "React", size: 1, tone: "grey" },
  { label: "Node.js", size: 1.05, tone: "light" },
  { label: "Prisma", size: 0.9, tone: "grey" },
  { label: "Redis", size: 0.85, tone: "dark" },
  { label: "Docker", size: 0.95, tone: "light" },
  { label: "WebSockets", size: 0.95, tone: "grey" },
  { label: "MongoDB", size: 0.85, tone: "light" },
  { label: "GSAP", size: 0.75, tone: "dark" },
  { label: "Three.js", size: 0.8, tone: "grey" },
  { label: "Tailwind", size: 0.8, tone: "light" },
  { label: "CI/CD", size: 0.7, tone: "dark" },
  { label: "JWT", size: 0.6, tone: "grey" },
];

const toneClass: Record<Tone, string> = {
  dark: "bg-[#0A0A0A] text-[#F3F0EC]",
  light: "bg-[#F3F0EC] text-[#0A0A0A] border border-[#0A0A0A]",
  grey: "bg-[#D7D9DB] text-[#0A0A0A]",
};

const GRAVITY = 2600;
const BOUNCE = 0.45;
const FRICTION = 0.995;
const REPEL = 160;

type Body = { x: number; y: number; vx: number; vy: number; r: number };

export default function StackPlayground() {
  const t = useTranslations("stack");
  const boxRef = useRef<HTMLDivElement>(null);
  const ballRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let W = box.clientWidth;
    let H = box.clientHeight;
    const unit = () => Math.min(W, 1400) * (W < 768 ? 0.115 : 0.055);

    const bodies: Body[] = items.map((it, i) => ({
      x: W * (0.15 + ((i * 0.37) % 0.7)),
      y: -unit() * (2 + i * 1.6),
      vx: 0,
      vy: 0,
      r: unit() * it.size,
    }));

    const place = () => {
      bodies.forEach((b, i) => {
        const el = ballRefs.current[i];
        if (!el) return;
        el.style.width = el.style.height = `${b.r * 2}px`;
        el.style.fontSize = `${Math.max(9, Math.min(b.r * 0.34, (b.r * 1.7) / (items[i].label.length * 0.62)))}px`;
        el.style.transform = `translate3d(${b.x - b.r}px,${b.y - b.r}px,0)`;
      });
    };

    let drag: { i: number; ox: number; oy: number; lx: number; ly: number; lt: number } | null = null;
    let pointer: { x: number; y: number } | null = null;
    let active = false;
    let started = false;
    let raf = 0;
    let last = 0;

    const step = (dt: number) => {
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (drag?.i === i) continue;
        b.vy += GRAVITY * dt;
        if (pointer && fine) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const d = Math.hypot(dx, dy);
          const reach = b.r + REPEL;
          if (d < reach && d > 0.01) {
            const f = (1 - d / reach) * 5200 * dt;
            b.vx += (dx / d) * f;
            b.vy += (dy / d) * f;
          }
        }
        b.vx *= FRICTION;
        b.vy *= FRICTION;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }

      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const min = a.r + b.r;
            const d2 = dx * dx + dy * dy;
            if (d2 >= min * min || d2 === 0) continue;
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;
            const overlap = (min - d) / 2;
            const aFixed = drag?.i === i;
            const bFixed = drag?.i === j;
            if (!aFixed) {
              a.x -= nx * overlap * (bFixed ? 2 : 1);
              a.y -= ny * overlap * (bFixed ? 2 : 1);
            }
            if (!bFixed) {
              b.x += nx * overlap * (aFixed ? 2 : 1);
              b.y += ny * overlap * (aFixed ? 2 : 1);
            }
            const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rel < 0) {
              const imp = (-(1 + BOUNCE) * rel) / 2;
              if (!aFixed) {
                a.vx -= imp * nx;
                a.vy -= imp * ny;
              }
              if (!bFixed) {
                b.vx += imp * nx;
                b.vy += imp * ny;
              }
            }
          }
        }

        for (const b of bodies) {
          if (b.x < b.r) {
            b.x = b.r;
            b.vx = Math.abs(b.vx) * BOUNCE;
          } else if (b.x > W - b.r) {
            b.x = W - b.r;
            b.vx = -Math.abs(b.vx) * BOUNCE;
          }
          if (b.y > H - b.r) {
            b.y = H - b.r;
            b.vy = -Math.abs(b.vy) * BOUNCE;
            b.vx *= 0.96;
          }
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      step(dt);
      place();
      if (active) raf = requestAnimationFrame(loop);
    };

    const run = () => {
      if (active) return;
      active = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      active = false;
      cancelAnimationFrame(raf);
    };

    place();

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          started = true;
          run();
        } else stop();
      },
      { threshold: 0.25 },
    );
    io.observe(box);

    const ro = new ResizeObserver(() => {
      W = box.clientWidth;
      H = box.clientHeight;
      bodies.forEach((b, i) => (b.r = unit() * items[i].size));
      if (!started) place();
    });
    ro.observe(box);

    const local = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-ball]");
      if (!el) return;
      const i = Number(el.dataset.ball);
      const b = bodies[i];
      const p = local(e);
      playNote(noteAt(i), { volume: 0.04, duration: 0.6 });
      if (e.pointerType !== "mouse") {
        b.vy = -1400 - Math.random() * 500;
        b.vx = (Math.random() - 0.5) * 900;
        return;
      }
      el.setPointerCapture(e.pointerId);
      drag = { i, ox: b.x - p.x, oy: b.y - p.y, lx: p.x, ly: p.y, lt: performance.now() };
      b.vx = b.vy = 0;
    };

    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pointer = e.pointerType === "mouse" ? p : null;
      if (!drag) return;
      const b = bodies[drag.i];
      const now = performance.now();
      const dt = Math.max((now - drag.lt) / 1000, 1 / 240);
      b.x = Math.min(Math.max(p.x + drag.ox, b.r), W - b.r);
      b.y = Math.min(p.y + drag.oy, H - b.r);
      b.vx = (p.x - drag.lx) / dt;
      b.vy = (p.y - drag.ly) / dt;
      drag.lx = p.x;
      drag.ly = p.y;
      drag.lt = now;
    };

    const onUp = () => {
      if (!drag) return;
      const b = bodies[drag.i];
      b.vx = Math.max(-3000, Math.min(3000, b.vx));
      b.vy = Math.max(-3000, Math.min(3000, b.vy));
      drag = null;
    };

    const onLeave = () => (pointer = null);

    box.addEventListener("pointerdown", onDown);
    box.addEventListener("pointermove", onMove);
    box.addEventListener("pointerup", onUp);
    box.addEventListener("pointercancel", onUp);
    box.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      box.removeEventListener("pointerdown", onDown);
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerup", onUp);
      box.removeEventListener("pointercancel", onUp);
      box.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section aria-labelledby="stack-title" className="flex flex-col gap-6 px-5 py-6 md:gap-10 md:px-10 md:py-10">
      <div className="flex flex-col gap-3 border-b border-[#6D6C6A] pb-8 md:flex-row md:items-end md:justify-between md:pb-15">
        <h2
          id="stack-title"
          className="text-[#0A0A0A] text-[3rem]/[2.5rem] md:text-[5.625rem]/[4.5rem] font-medium tracking-[-0.0313rem] uppercase">
          <LetterRise>{t("title")}</LetterRise>
        </h2>
        <p className="text-[#ADADAD] font-medium text-[1rem]/[1.25rem] md:text-[1.125rem]/[1.3125rem] tracking-[-0.045rem] md:text-end">
          {t("hint")}
        </p>
      </div>

      <ul lang="en" className="sr-only flex flex-wrap gap-2 motion-reduce:not-sr-only">
          {items.map((it) => (
            <li key={it.label} className={`rounded-full px-4 py-2 text-[0.875rem] font-semibold uppercase ${toneClass[it.tone]}`}>
              {it.label}
            </li>
          ))}
      </ul>
        <div
          ref={boxRef}
          aria-hidden
          lang="en"
          className="relative h-[52svh] motion-reduce:hidden min-h-80 w-full touch-pan-y overflow-hidden border-b border-[#D7D9DB] md:h-[58svh]">
          {items.map((it, i) => (
            <button
              key={it.label}
              type="button"
              tabIndex={-1}
              data-ball={i}
              ref={(el) => {
                ballRefs.current[i] = el;
              }}
              className={`absolute left-0 top-0 flex cursor-grab select-none items-center justify-center rounded-full text-center font-semibold uppercase leading-none tracking-[-0.04em] will-change-transform active:cursor-grabbing ${toneClass[it.tone]}`}
              style={{ transform: "translate3d(-200px,-200px,0)" }}>
              {it.label}
            </button>
          ))}
        </div>
    </section>
  );
}
