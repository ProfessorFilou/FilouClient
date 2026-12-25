import { useEffect, useRef } from "react";
import { useThemeStore } from "../../store/useThemeStore";
import { useQualitySettingsStore } from "../../store/quality-settings-store";
import { hexToRgb } from "../../lib/color";
import { pointer, prefersReducedMotion } from "./pointer";

const TILE_W = 34;
const TILE_H = 17;
const DEPTH = 46;
const SHADES = 24;

interface Ripple { x: number; y: number; start: number }

/** Isometrisches Blockfeld: Bloecke heben sich unter der Maus, Klicks schlagen Wellen. */
export function BlockField({ horizon = 0.42 }: { horizon?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const accent = useThemeStore((s) => s.accentColor.value);
  const still = useThemeStore((s) => s.staticBackground);
  const quality = useQualitySettingsStore((s) => s.qualityLevel);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const { r, g, b } = hexToRgb(accent);
    // Farbstufen einmal berechnen: dunkel im Tal, Akzentfarbe auf dem Kamm.
    const mix = (amount: number, light: number) => {
      const channel = (base: number, value: number) =>
        Math.round((base + (value - base) * amount) * light);
      return `rgb(${channel(30, r)},${channel(24, g)},${channel(58, b)})`;
    };
    const tops = Array.from({ length: SHADES }, (_, i) => mix(i / (SHADES - 1), 1));
    const lefts = Array.from({ length: SHADES }, (_, i) => mix(i / (SHADES - 1), 0.56));
    const rights = Array.from({ length: SHADES }, (_, i) => mix(i / (SHADES - 1), 0.38));

    const size = quality === "low" ? 1.5 : quality === "high" ? 0.9 : 1.15;
    const w = TILE_W * size;
    const h = TILE_H * size;
    const frozen = still || prefersReducedMotion();
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let mx = -9999;
    let my = -9999;
    let ripples: Ripple[] = [];

    const draw = (now: number) => {
      const time = now / 1000;
      const top = height * horizon;
      ctx.clearRect(0, 0, width, height);
      ripples = ripples.filter((ripple) => now - ripple.start < 1800);
      const rows = Math.ceil((height - top + DEPTH) / h) + 2;
      const cols = Math.ceil(width / (w * 2)) + 2;
      for (let row = 0; row < rows; row++) {
        const offset = row % 2 ? w : 0;
        const y = top + row * h;
        for (let col = -1; col < cols; col++) {
          const x = col * w * 2 + offset;
          const speck = Math.abs(Math.sin(row * 127.1 + col * 311.7) * 43758.5453) % 1;
          const swell = (Math.sin(x * 0.006 + time * 0.7) + Math.sin(y * 0.013 - time * 0.55 + x * 0.002)) * 0.25 + 0.5;
          // Die Mitte bleibt flach, damit Figur und Text ruhig stehen.
          const side = Math.min(1, Math.abs(x / width - 0.5) * 2);
          let lift = swell * (0.12 + side * side * 0.62);
          const dx = x - mx;
          const dy = (y - my) * 1.9;
          lift += 0.75 * Math.exp(-(dx * dx + dy * dy) / 16000);
          for (const ripple of ripples) {
            const age = (now - ripple.start) / 1000;
            const distance = Math.hypot(x - ripple.x, (y - ripple.y) * 1.9);
            const ring = distance - age * 620;
            lift += 0.8 * Math.exp(-(ring * ring) / 2600) * (1 - age / 1.8);
          }
          const shade = Math.min(SHADES - 1, Math.max(0, Math.floor((lift * 0.72 + speck * 0.16) * SHADES)));
          const py = y - lift * 38;
          ctx.fillStyle = tops[shade];
          ctx.beginPath();
          ctx.moveTo(x, py - h);
          ctx.lineTo(x + w, py);
          ctx.lineTo(x, py + h);
          ctx.lineTo(x - w, py);
          ctx.fill();
          ctx.fillStyle = lefts[shade];
          ctx.beginPath();
          ctx.moveTo(x - w, py);
          ctx.lineTo(x, py + h);
          ctx.lineTo(x, py + h + DEPTH);
          ctx.lineTo(x - w, py + DEPTH);
          ctx.fill();
          ctx.fillStyle = rights[shade];
          ctx.beginPath();
          ctx.moveTo(x + w, py);
          ctx.lineTo(x, py + h);
          ctx.lineTo(x, py + h + DEPTH);
          ctx.lineTo(x + w, py + DEPTH);
          ctx.fill();
        }
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 1000 / 40 || document.hidden) return;
      last = now;
      if (pointer.seen) {
        const box = canvas.getBoundingClientRect();
        const tx = pointer.x - box.left;
        const ty = pointer.y - box.top;
        if (mx < -9000) { mx = tx; my = ty; }
        mx += (tx - mx) * 0.16;
        my += (ty - my) * 0.16;
      }
      draw(now);
    };

    const resize = new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width;
      canvas.height = height;
      draw(performance.now());
    });
    resize.observe(canvas);

    const onDown = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      ripples.push({ x: event.clientX - box.left, y: event.clientY - box.top, start: performance.now() });
      if (ripples.length > 4) ripples.shift();
    };
    if (!frozen) {
      window.addEventListener("pointerdown", onDown);
      frame = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("pointerdown", onDown);
    };
  }, [accent, still, quality, horizon]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ backgroundColor: "#0c0a17" }}>
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(60% 55% at 50% 38%, ${accent}70, transparent 72%)` }}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{
          maskImage: `linear-gradient(to bottom, transparent ${horizon * 100 - 3}%, #000 ${horizon * 100 + 24}%)`,
          WebkitMaskImage: `linear-gradient(to bottom, transparent ${horizon * 100 - 3}%, #000 ${horizon * 100 + 24}%)`,
        }}
      />
    </div>
  );
}
