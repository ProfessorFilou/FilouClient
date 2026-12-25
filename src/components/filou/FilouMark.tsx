import { useEffect, useId, useRef } from "react";
import { pointer, prefersReducedMotion } from "./pointer";

/** Die Kugel mit den Augen. Sie schaut der Maus nach und blinzelt. */
export function FilouMark({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const id = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    let blinkAt = performance.now() + 2500;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!svgRef.current || !eyesRef.current) return;
      const box = svgRef.current.getBoundingClientRect();
      const dx = pointer.seen ? pointer.x - box.left - box.width / 2 : 0;
      const dy = pointer.seen ? pointer.y - box.top - box.height / 2 : 0;
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, distance / 160) * 13;
      x += ((dx / distance) * reach - x) * 0.14;
      y += ((dy / distance) * reach - y) * 0.14;
      if (now > blinkAt + 150) blinkAt = now + 2200 + Math.random() * 3800;
      const open = now > blinkAt ? 0.12 : 1;
      eyesRef.current.setAttribute("transform", `translate(${50 + x} ${46 + y}) scale(1 ${open})`);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <svg ref={svgRef} viewBox="0 0 100 100" className={className} style={style} role="img" aria-label="FilouClient">
      <defs>
        <radialGradient id={id} cx=".36" cy=".28" r=".85">
          <stop stopColor="#d9ccff" />
          <stop offset=".5" stopColor="#9468fa" />
          <stop offset="1" stopColor="#5a2fd0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="49" fill={`url(#${id})`} />
      <g ref={eyesRef} transform="translate(50 46)" fill="#0c0a17">
        <rect x="-21" y="-20" width="15" height="40" rx="7.5" />
        <rect x="6" y="-20" width="15" height="40" rx="7.5" />
      </g>
    </svg>
  );
}

export function FilouWordmark({ className }: { className?: string }) {
  return (
    <span className={`filou-type inline-flex items-center ${className ?? ""}`} aria-label="FilouClient">
      <span aria-hidden>Fil</span>
      <FilouMark className="filou-o" />
      <span aria-hidden>uClient</span>
    </span>
  );
}
