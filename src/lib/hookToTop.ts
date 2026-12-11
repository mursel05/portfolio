import gsap from "gsap";
import { getLenis } from "@/lib/lenis";

/**
 * "Back to top" as a fired grappling hook.
 *  1. Fire: muzzle flash, sparks and smoke at the button; the hook launches with a spark trail.
 *  2. Rope: a verlet-simulated rope (gravity, inertia, length constraints) trails and whips behind it.
 *  3. Catch: the tip strikes the top edge: impact sparks, crack lines, prongs spread, recoil.
 *  4. Tension: the slack rope swings, then goes taut; the page is pulled up (hero comes to the visitor).
 *  5. Release: the far end lets go, the rope whips up into the hook, the hook drops away.
 * Reduced motion: plain jump to the top.
 */

const HOOK_SVG =
  '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="overflow:visible">' +
  '<path d="M12 23V4"/><path d="M8.5 7.5 12 3l3.5 4.5"/>' +
  '<g data-prongs style="transform-origin:12px 9px;transform:scaleX(0.55);transition:transform .2s cubic-bezier(.3,1.7,.5,1)">' +
  '<path d="M12 9c-3 0-5.6 1.6-6.6 4.6"/><path d="M12 9c3 0 5.6 1.6 6.6 4.6"/></g></svg>';

const HOOK = 26; // rendered hook size (px); the rope ties on at the bottom centre
const EMBED = 4; // px the tail rises past "tip at the edge": the drawn tip ends ~1px into the edge
const PULL = 1.4; // seconds of scroll
const N = 30; // rope points
const GRAVITY = 1800; // px/s²

type Pt = { x: number; y: number; px: number; py: number };
type Particle = {
  kind: "spark" | "smoke" | "flash" | "crack";
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
};

let busy = false;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function scrollToTop(duration: number, onComplete?: () => void) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(0, { duration, easing: easeInOutCubic, lock: true, force: true, onComplete: () => onComplete?.() });
  } else {
    window.scrollTo({ top: 0, behavior: duration ? "smooth" : "auto" });
    if (onComplete) setTimeout(onComplete, duration * 1000);
  }
}

function makeCanvas(z: number, blend: boolean) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const c = document.createElement("canvas");
  c.width = Math.round(window.innerWidth * dpr);
  c.height = Math.round(window.innerHeight * dpr);
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = `position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:${z};${blend ? "mix-blend-mode:difference;" : ""}`;
  const g = c.getContext("2d")!;
  g.scale(dpr, dpr);
  document.body.append(c);
  return { c, g };
}

export function hookToTop(origin: Element | null) {
  if (busy) return;
  if (!origin || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    scrollToTop(0);
    return;
  }
  busy = true;

  // Dev-only tuning aid: ?hook-speed=0.2 plays the whole sequence at 20% speed.
  let speed = 1;
  if (process.env.NODE_ENV !== "production") {
    const s = Number(new URLSearchParams(location.search).get("hook-speed"));
    if (s > 0) speed = s;
  }
  const prevScale = gsap.globalTimeline.timeScale();
  gsap.globalTimeline.timeScale(speed);

  const W = window.innerWidth;
  const H = window.innerHeight;
  // rope draws in "difference" so it reads on dark and light sections; fire keeps its real colours
  const rope = makeCanvas(300, true);
  const fx = makeCanvas(301, false);
  const hookEl = document.createElement("div");
  hookEl.setAttribute("aria-hidden", "true");
  hookEl.style.cssText = `position:fixed;left:0;top:0;width:${HOOK}px;height:${HOOK}px;z-index:302;pointer-events:none;mix-blend-mode:difference;color:#fff;transform-origin:50% 100%;will-change:transform`;
  hookEl.innerHTML = HOOK_SVG;
  document.body.append(hookEl);
  const prongs = hookEl.querySelector<SVGGElement>("[data-prongs]");

  const originEl = origin as HTMLElement;
  const prevVisibility = originEl.style.visibility;
  originEl.style.visibility = "hidden";

  const r = origin.getBoundingClientRect();
  const anchor = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  const tail = { x: anchor.x, y: anchor.y }; // where the rope ties on; the tip leads by HOOK
  const ctl = { slack: 1.06, reel: 1, alpha: 1 };
  let anchorPinned = true;
  let releasedLength = 0;

  // rope points: 0 = hook end, N-1 = anchor end; a little sideways velocity so it never flies dead straight
  const pts: Pt[] = Array.from({ length: N }, (_, i) => {
    const wobble = Math.sin((i / (N - 1)) * Math.PI * 3) * 5;
    return { x: anchor.x, y: anchor.y, px: anchor.x - wobble, py: anchor.y };
  });

  const particles: Particle[] = [];
  const spark = (x: number, y: number, angle: number, speed: number, life: number, size = 2) =>
    particles.push({ kind: "spark", x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life, max: life, size });

  const fire = (x: number, y: number) => {
    particles.push({ kind: "flash", x, y, vx: 0, vy: 0, life: 0.16, max: 0.16, size: 46 });
    for (let i = 0; i < 28; i++) spark(x, y, -Math.PI / 2 + rand(-1.3, 1.3), rand(280, 950), rand(0.25, 0.6), rand(1.5, 3));
    for (let i = 0; i < 7; i++)
      particles.push({ kind: "smoke", x: x + rand(-8, 8), y: y + rand(-6, 6), vx: rand(-40, 40), vy: rand(-140, -40), life: rand(0.7, 1.1), max: 1.1, size: rand(8, 16) });
  };

  const impact = (x: number, y: number) => {
    particles.push({ kind: "flash", x, y, vx: 0, vy: 0, life: 0.12, max: 0.12, size: 34 });
    for (let i = 0; i < 22; i++) spark(x, y, rand(0.15, Math.PI - 0.15), rand(180, 620), rand(0.3, 0.7), rand(1.2, 2.6));
    for (let i = 0; i < 7; i++) {
      const a = rand(0.1, Math.PI - 0.1); // cracks spread along/below the edge
      particles.push({ kind: "crack", x, y, vx: Math.cos(a), vy: Math.sin(a) * 0.35, life: 1.3, max: 1.3, size: rand(10, 30) });
    }
  };

  let flying = false;
  let lastDeg = 0;
  // during the pull the rope's far end winches up toward the hook, in step with the scroll
  const pull = { active: false, from: 0, anchorFrom: 0 };
  const winch = () => {
    if (!pull.active) return;
    const progress = pull.from > 0 ? Math.min(1, Math.max(0, 1 - window.scrollY / pull.from)) : 1;
    const target = HOOK + 70; // stop a little below the hook
    anchor.y = pull.anchorFrom + (target - pull.anchorFrom) * progress;
  };

  const simulate = (dt: number) => {
    const dist = Math.hypot(tail.x - anchor.x, tail.y - anchor.y);
    const total = anchorPinned ? Math.max(dist * ctl.slack, 1) : releasedLength * ctl.reel;
    const seg = total / (N - 1);

    for (let i = 1; i < N; i++) {
      if (i === N - 1 && anchorPinned) continue;
      const p = pts[i];
      const vx = (p.x - p.px) * 0.985;
      const vy = (p.y - p.py) * 0.985;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + GRAVITY * dt * dt;
    }
    for (let k = 0; k < 14; k++) {
      pts[0].x = tail.x;
      pts[0].y = tail.y;
      if (anchorPinned) {
        pts[N - 1].x = anchor.x;
        pts[N - 1].y = anchor.y;
      }
      for (let i = 0; i < N - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const wa = i === 0 ? 0 : 1;
        const wb = i + 1 === N - 1 && anchorPinned ? 0 : 1;
        if (!wa && !wb) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const diff = (d - seg) / d / (wa + wb);
        a.x += dx * diff * wa;
        a.y += dy * diff * wa;
        b.x -= dx * diff * wb;
        b.y -= dy * diff * wb;
      }
    }
  };

  const drawRope = () => {
    const g = rope.g;
    g.clearRect(0, 0, W, H);
    g.globalAlpha = ctl.alpha;
    g.strokeStyle = "#fff";
    g.lineCap = "round";
    g.lineJoin = "round";
    const path = () => {
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < N - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        g.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      g.lineTo(pts[N - 1].x, pts[N - 1].y);
    };
    g.lineWidth = 2.6;
    g.setLineDash([]);
    path();
    g.stroke();
    // braid texture
    g.lineWidth = 1;
    g.globalAlpha = 0.45 * ctl.alpha;
    g.setLineDash([2, 3]);
    path();
    g.stroke();
    g.globalAlpha = 1;
  };

  const drawFx = (dt: number) => {
    const g = fx.g;
    g.clearRect(0, 0, W, H);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      const t = p.life / p.max; // 1 → 0
      if (p.kind === "spark") {
        p.vy += GRAVITY * 0.5 * dt;
        p.vx *= 0.98;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        g.strokeStyle = t > 0.6 ? `rgba(255,236,170,${t})` : t > 0.3 ? `rgba(255,150,40,${t})` : `rgba(230,60,20,${t})`;
        g.lineWidth = p.size;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * 0.018, p.y - p.vy * 0.018);
        g.stroke();
      } else if (p.kind === "smoke") {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.size += 30 * dt;
        g.fillStyle = `rgba(150,150,150,${0.28 * t})`;
        g.beginPath();
        g.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        g.fill();
      } else if (p.kind === "flash") {
        const rad = p.size * (1.4 - t * 0.4);
        const grad = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        grad.addColorStop(0, `rgba(255,250,220,${t})`);
        grad.addColorStop(0.35, `rgba(255,170,50,${0.8 * t})`);
        grad.addColorStop(1, "rgba(255,90,0,0)");
        g.fillStyle = grad;
        g.beginPath();
        g.arc(p.x, p.y, rad, 0, Math.PI * 2);
        g.fill();
      } else {
        // crack: grows fast, then fades
        const len = p.size * Math.min(1, (1 - t) * 6);
        g.strokeStyle = `rgba(160,160,160,${Math.min(1, t * 1.5) * 0.8})`;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x + p.vx * len, p.y + p.vy * len);
        g.stroke();
      }
    }
  };

  let lockedDeg: number | null = null;
  const drawHook = () => {
    // the hook points away from the rope, so it leads in flight and hangs naturally afterwards;
    // once released its angle is frozen (the rope whipping up past it must not flip it over)
    const dx = tail.x - pts[2].x;
    const dy = tail.y - pts[2].y;
    const deg = lockedDeg ?? (Math.hypot(dx, dy) > 0.5 ? (Math.atan2(dx, -dy) * 180) / Math.PI : 0);
    lastDeg = deg;
    hookEl.style.transform = `translate(${tail.x - HOOK / 2}px, ${tail.y - HOOK}px) rotate(${deg}deg)`;
    hookEl.style.opacity = String(ctl.alpha);
  };

  const tick = (_time: number, deltaMs: number) => {
    const dt = Math.min((deltaMs / 1000) * speed, 1 / 30);
    winch();
    simulate(dt / 2);
    simulate(dt / 2);
    if (flying && Math.random() < 0.9) spark(tail.x, tail.y, Math.PI / 2 + rand(-0.5, 0.5), rand(60, 220), rand(0.2, 0.4), rand(1, 2));
    drawRope();
    drawHook();
    drawFx(dt);
  };
  gsap.ticker.add(tick);

  const cleanup = () => {
    gsap.ticker.remove(tick);
    rope.c.remove();
    fx.c.remove();
    hookEl.remove();
    originEl.style.visibility = prevVisibility;
    gsap.globalTimeline.timeScale(prevScale);
    busy = false;
  };

  const caught = HOOK - EMBED; // tail y when the tip has struck just past the top edge

  const release = () => {
    // the far end lets go: the rope whips up into the hook, prongs fold, the hook drops away
    lockedDeg = lastDeg;
    anchorPinned = false;
    releasedLength = Math.hypot(tail.x - anchor.x, tail.y - anchor.y);
    if (prongs) prongs.style.transform = "scaleX(0.55)";
    gsap
      .timeline({ onComplete: cleanup })
      .to(ctl, { reel: 0.03, duration: 0.5, ease: "power3.in" })
      .to(tail, { y: caught + 70, duration: 0.45, ease: "power2.in" }, ">-0.05")
      .to(ctl, { alpha: 0, duration: 0.35, ease: "power1.in" }, "<0.1");
  };

  gsap
    .timeline()
    .add(() => {
      fire(anchor.x, anchor.y);
      flying = true;
    })
    // launch: fast off the button, still moving hard when it strikes
    .to(tail, { y: caught, x: anchor.x + rand(-6, 6), duration: 0.38, ease: "power1.out" })
    .add(() => {
      flying = false;
      impact(tail.x, 0);
      if (prongs) prongs.style.transform = "scaleX(1.15)";
    })
    // recoil, then the hook sits in the edge; the rope keeps its momentum and goes slack
    .to(tail, { y: caught + 6, duration: 0.06, ease: "power1.out" })
    .to(tail, { y: caught, duration: 0.3, ease: "back.out(2.5)" })
    .add(() => {
      if (prongs) prongs.style.transform = "scaleX(1)";
    })
    // let it swing for a beat, then haul it taut
    .to(ctl, { slack: 0.995, duration: 0.3, ease: "power2.in" }, "+=0.35")
    .add(() => {
      pull.from = window.scrollY;
      pull.anchorFrom = anchor.y;
      pull.active = true;
      scrollToTop(PULL / speed, () => {
        pull.active = false;
        release();
      });
    });
}
