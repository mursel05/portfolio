"use client";

import { useEffect, useRef } from "react";

type Props = { className?: string; color?: string; cell?: number };

export default function WarpGrid({ className = "", color = "rgba(243,240,236,0.14)", cell = 44 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = false;
    const well = { x: 0.7, y: 0.6, tx: 0.7, ty: 0.6, strength: 0.6, target: 0.6 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      draw(performance.now());
    };

    const warp = (x: number, y: number, t: number) => {
      const wx = well.x * w;
      const wy = well.y * h;
      const dx = x - wx;
      const dy = y - wy;
      const d = Math.hypot(dx, dy);
      const radius = Math.max(w, h) * 0.45;
      const pulse = reduced ? 1 : 1 + 0.18 * Math.sin(t / 650);
      const pull = well.strength * pulse * Math.exp(-(d * d) / (radius * radius * 0.35));
      const k = d > 0.001 ? (pull * radius * 0.28) / Math.max(d, radius * 0.08) : 0;
      return [x - dx * k * 0.6, y - dy * k * 0.6 + pull * 22] as const;
    };

    const draw = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      const step = 8;
      for (let x = 0; x <= w + cell; x += cell) {
        ctx.beginPath();
        for (let y = 0; y <= h; y += step) {
          const [px, py] = warp(x, y, t);
          if (y === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      for (let y = 0; y <= h + cell; y += cell) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += step) {
          const [px, py] = warp(x, y, t);
          if (x === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    };

    const loop = (t: number) => {
      well.x += (well.tx - well.x) * 0.06;
      well.y += (well.ty - well.y) * 0.06;
      well.strength += (well.target - well.strength) * 0.05;
      draw(t);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      well.tx = (e.clientX - r.left) / r.width;
      well.ty = (e.clientY - r.top) / r.height;
      well.target = 1;
    };
    const onLeave = () => {
      well.tx = 0.7;
      well.ty = 0.6;
      well.target = 0.6;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !reduced;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    const host = canvas.parentElement;
    host?.addEventListener("pointermove", onMove, { passive: true });
    host?.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerleave", onLeave);
    };
  }, [color, cell]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
