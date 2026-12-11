"use client";

import { useEffect } from "react";
import gsap from "gsap";

export const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/";
const SCRAMBLE_MS = 420;

function textNodes(el: Element) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) {
    const n = walker.currentNode as Text;
    if (n.data.trim()) nodes.push(n);
  }
  return nodes;
}

const running = new WeakSet<Element>();

function freeze(nodes: Text[]) {
  const cells: { el: HTMLSpanElement; ch: string }[] = [];
  const swaps: [Text, HTMLSpanElement][] = [];
  const range = document.createRange();
  for (const node of nodes) {
    const chars = [...node.data];
    const widths: number[] = [];
    let offset = 0;
    for (const ch of chars) {
      range.setStart(node, offset);
      range.setEnd(node, offset + ch.length);
      widths.push(range.getBoundingClientRect().width);
      offset += ch.length;
    }
    const wrap = document.createElement("span");
    let word: HTMLSpanElement | null = null;
    chars.forEach((ch, i) => {
      if (/\s/.test(ch)) {
        word = null;
        wrap.append(ch);
        return;
      }
      if (!word) {
        word = document.createElement("span");
        word.style.setProperty("white-space", "nowrap", "important");
        wrap.append(word);
      }
      const cell = document.createElement("span");
      cell.textContent = ch;
      cell.style.display = "inline-block";
      cell.style.width = `${widths[i]}px`;
      cell.style.letterSpacing = "0";
      cell.style.textAlign = "center";
      cell.style.overflow = "visible";
      word.append(cell);
      cells.push({ el: cell, ch });
    });
    swaps.push([node, wrap]);
  }
  swaps.forEach(([node, wrap]) => node.replaceWith(wrap));
  return { cells, restore: () => swaps.forEach(([node, wrap]) => wrap.replaceWith(node)) };
}

function scramble(el: HTMLElement) {
  if (running.has(el)) return;
  const nodes = textNodes(el);
  if (!nodes.length) return;
  running.add(el);

  const { cells, restore } = freeze(nodes);
  const start = performance.now();
  const frame = (now: number) => {
    const p = Math.min((now - start) / SCRAMBLE_MS, 1);
    cells.forEach((cell, i) => {
      cell.el.textContent = p >= (i + 1) / cells.length ? cell.ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    });
    if (p < 1) {
      requestAnimationFrame(frame);
      return;
    }
    restore();
    running.delete(el);
  };
  requestAnimationFrame(frame);
}

export default function MotionHooks() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    let magnet: HTMLElement | null = null;
    let tilt: HTMLElement | null = null;

    const release = (el: HTMLElement, props: gsap.TweenVars) =>
      gsap.to(el, { ...props, duration: 0.9, ease: "elastic.out(1, 0.4)", overwrite: "auto" });

    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const s = target?.closest<HTMLElement>("[data-scramble]");
      if (s && !s.contains(e.relatedTarget as Node | null)) scramble(s);
    };

    const onMove = (e: PointerEvent) => {
      const target = e.target as Element | null;

      const m = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (magnet && magnet !== m) release(magnet, { x: 0, y: 0 });
      magnet = m;
      if (m) {
        const r = m.getBoundingClientRect();
        const strength = Number(m.dataset.magnetic) || 0.3;
        gsap.to(m, {
          x: (e.clientX - (r.left + r.width / 2)) * strength,
          y: (e.clientY - (r.top + r.height / 2)) * strength,
          duration: 0.4,
          ease: "power3.out",
          overwrite: "auto",
        });
      }

      const t = target?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (tilt && tilt !== t) release(tilt, { rotateX: 0, rotateY: 0, scale: 1 });
      tilt = t;
      if (t) {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        const max = Number(t.dataset.tilt) || 8;
        gsap.to(t, {
          rotateY: px * max * 2,
          rotateX: -py * max * 2,
          scale: 1.02,
          transformPerspective: 900,
          duration: 0.5,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const onLeaveWindow = () => {
      if (magnet) release(magnet, { x: 0, y: 0 });
      if (tilt) release(tilt, { rotateX: 0, rotateY: 0, scale: 1 });
      magnet = tilt = null;
    };

    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveWindow);
    return () => {
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
    };
  }, []);

  return null;
}
