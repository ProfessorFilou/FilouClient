import { useEffect, useRef } from "react";
import { useThemeStore } from "../../store/useThemeStore";
import { prefersReducedMotion } from "./pointer";

interface Spark { x: number; y: number; vx: number; vy: number; life: number; size: number; color: string }

/** Kleine Pixel hinter der Maus und beim Klicken. Laeuft nur, solange Pixel fliegen. */
export function PointerSparks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const accent = useThemeStore((s) => s.accentColor);
  const still = useThemeStore((s) => s.staticBackground);

  useEffect(() => {
    if (still || prefersReducedMotion()) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const colors = [accent.value, accent.light, "#f5f2ff"];
    let sparks: Spark[] = [];
    let frame = 0;
    let lastX = 0;
    let lastY = 0;

    const fit = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    fit();

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparks = sparks.filter((spark) => (spark.life -= 0.03) > 0);
      for (const spark of sparks) {
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vy += 0.09;
        ctx.globalAlpha = Math.min(1, spark.life * 1.4);
        ctx.fillStyle = spark.color;
        ctx.fillRect(Math.round(spark.x), Math.round(spark.y), spark.size, spark.size);
      }
      ctx.globalAlpha = 1;
      frame = sparks.length ? requestAnimationFrame(tick) : 0;
    };
    const add = (x: number, y: number, count: number, force: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * force;
        sparks.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - force * 0.25,
          life: 0.5 + Math.random() * 0.5,
          size: Math.random() < 0.3 ? 5 : 3,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
      if (sparks.length > 160) sparks.splice(0, sparks.length - 160);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - lastX, event.clientY - lastY) < 22) return;
      lastX = event.clientX;
      lastY = event.clientY;
      add(lastX, lastY, 1, 0.8);
    };
    const onDown = (event: PointerEvent) => add(event.clientX, event.clientY, 16, 4.2);

    window.addEventListener("resize", fit);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [accent, still]);

  return <canvas ref={canvasRef} aria-hidden className="fixed inset-0 pointer-events-none" style={{ zIndex: 99999 }} />;
}
