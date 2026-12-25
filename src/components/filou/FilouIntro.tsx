import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { FilouMark } from "./FilouMark";
import { prefersReducedMotion } from "./pointer";

let played = false;

/** Startanimation: Die Kugel faellt ins Wort und die Buchstaben huepfen. Klick oder Taste ueberspringt. */
export function FilouIntro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => !played && !prefersReducedMotion());

  useEffect(() => {
    if (!visible) return;
    const finish = () => {
      played = true;
      setVisible(false);
    };
    let timeline: gsap.core.Timeline;
    const ctx = gsap.context(() => {
      timeline = gsap
        .timeline({ onComplete: finish })
        .from(".intro-letter", { yPercent: 130, opacity: 0, duration: 0.45, stagger: 0.03, ease: "back.out(1.8)" })
        .from(".intro-ball", { y: "-75vh", rotate: -260, duration: 0.6, ease: "power2.in" }, 0.15)
        .to(".intro-ball", { scaleX: 1.28, scaleY: 0.7, duration: 0.07, transformOrigin: "50% 100%" })
        .to(".intro-ball", { scaleX: 1, scaleY: 1, duration: 0.55, ease: "elastic.out(1.2, .4)" })
        .to(".intro-letter", { y: -24, duration: 0.13, stagger: { each: 0.018, from: 3 }, ease: "power2.out" }, 0.8)
        .to(".intro-letter", { y: 0, duration: 0.3, stagger: { each: 0.018, from: 3 }, ease: "bounce.out" }, 0.94)
        .to(rootRef.current, { clipPath: "circle(0% at 50% 50%)", duration: 0.5, ease: "power3.in" }, 1.65);
    }, rootRef);
    const skip = () => timeline.time() < 1.6 && timeline.seek(1.65);
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      ctx.revert();
    };
  }, [visible]);

  if (!visible) return null;
  return (
    <div
      ref={rootRef}
      className="fixed inset-0 flex items-center justify-center"
      style={{
        zIndex: 99998,
        clipPath: "circle(100% at 50% 50%)",
        background: "radial-gradient(60% 60% at 50% 50%, #2b2152, #0c0a17 75%)",
      }}
    >
      <div className="filou-type flex items-center text-[clamp(3.5rem,9vw,8rem)]">
        {[..."Fil"].map((letter, i) => <span key={i} className="intro-letter inline-block">{letter}</span>)}
        <FilouMark className="filou-o intro-ball" />
        {[..."uClient"].map((letter, i) => <span key={i} className="intro-letter inline-block">{letter}</span>)}
      </div>
    </div>
  );
}
