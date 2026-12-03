"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
};

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
uniform sampler2D uImage;
uniform sampler2D uFlow;
uniform vec2 uRes;
uniform float uReveal;
uniform float uTime;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }

void main() {
  vec2 flow = texture2D(uFlow, vUv).rg - 0.5;
  flow *= smoothstep(0.02, 0.05, length(flow));
  vec2 uv = clamp(vUv - flow * 0.14, 0.0, 1.0);
  vec3 photo = texture2D(uImage, uv).rgb;

  float cell = max(6.0, uRes.x / 70.0);
  vec2 px = vUv * uRes;
  vec2 id = floor(px / cell);
  vec2 center = (id + 0.5) * cell / uRes;
  float lum = dot(texture2D(uImage, center).rgb, vec3(0.2126, 0.7152, 0.0722));
  float d = length(fract(px / cell) - 0.5);
  float flicker = 0.85 + 0.15 * sin(uTime * 9.0 + hash(id) * 6.28);
  float dots = smoothstep(0.5, 0.42, d / max(lum * flicker, 0.05)) * (0.25 + lum);
  vec3 dotCol = vec3(dots);

  float row = 1.0 - (id.y * cell / uRes.y);
  float front = uReveal * 1.35 - 0.2 + (hash(id) - 0.5) * 0.12;
  float show = step(row, front);
  float ghost = smoothstep(front + 0.25, front, row);
  vec3 col = mix(dotCol * ghost, photo, show);
  gl_FragColor = vec4(col, 1.0);
}`;

const FLOW_W = 48;
const FLOW_H = 60;

export default function LiquidPortrait({ src, alt, sizes, className = "" }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!wrap || !canvas || !img) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: false });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const makeTex = (unit: number) => {
      const tex = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    };
    const imageTex = makeTex(0);
    const flowTex = makeTex(1);
    gl.uniform1i(gl.getUniformLocation(prog, "uImage"), 0);
    gl.uniform1i(gl.getUniformLocation(prog, "uFlow"), 1);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uReveal = gl.getUniformLocation(prog, "uReveal");
    const uTime = gl.getUniformLocation(prog, "uTime");

    const flow = document.createElement("canvas");
    flow.width = FLOW_W;
    flow.height = FLOW_H;
    const fx = flow.getContext("2d")!;
    fx.fillStyle = "rgb(128,128,128)";
    fx.fillRect(0, 0, FLOW_W, FLOW_H);

    let raf = 0;
    let running = false;
    let visible = false;
    let ready = false;
    let revealStart = 0;
    let energy = 0;
    let last: { x: number; y: number; t: number } | null = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(wrap.clientWidth * dpr);
      canvas.height = Math.round(wrap.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!revealStart) revealStart = now;
      const reveal = Math.min((now - revealStart) / 1800, 1);
      fx.globalCompositeOperation = "source-over";
      fx.fillStyle = "rgba(128,128,128,0.07)";
      fx.fillRect(0, 0, FLOW_W, FLOW_H);
      energy *= 0.96;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, flowTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flow);
      gl.uniform1f(uReveal, reveal);
      gl.uniform1f(uTime, now / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (visible && (reveal < 1 || energy > 0.002)) raf = requestAnimationFrame(frame);
      else running = false;
    };

    const kick = () => {
      if (!ready || !visible || running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const now = performance.now();
      if (last) {
        const dt = Math.max((now - last.t) / 1000, 1 / 240);
        const vx = Math.max(-1, Math.min(1, ((x - last.x) / dt) * 0.35));
        const vy = Math.max(-1, Math.min(1, ((y - last.y) / dt) * 0.35));
        const cx = x * FLOW_W;
        const cy = y * FLOW_H;
        const rad = FLOW_W * 0.22;
        const g = fx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const col = `${Math.round(128 + vx * 127)},${Math.round(128 + vy * 127)},128`;
        g.addColorStop(0, `rgba(${col},0.55)`);
        g.addColorStop(1, `rgba(${col},0)`);
        fx.fillStyle = g;
        fx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
        energy = Math.min(1, energy + Math.hypot(vx, vy) * 0.5);
      }
      last = { x, y, t: now };
      kick();
    };
    const onLeave = () => (last = null);

    const start = () => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, imageTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      resize();
      ready = true;
      canvas.style.opacity = "1";
      kick();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    io.observe(wrap);
    const ro = new ResizeObserver(() => {
      if (!ready) return;
      resize();
      revealStart = revealStart || performance.now();
      kick();
    });
    ro.observe(wrap);

    if (img.complete && img.naturalWidth) start();
    else img.addEventListener("load", start, { once: true });

    wrap.addEventListener("pointermove", onMove, { passive: true });
    wrap.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      img.removeEventListener("load", start);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      <Image ref={imgRef} src={src} alt={alt} fill priority sizes={sizes} className="object-cover" />
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300 motion-reduce:hidden"
      />
    </div>
  );
}
