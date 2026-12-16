import { useEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "../hooks/useReducedMotion";

const NAME = "MD HASAN MAHFUZ";

/** Cinematic title card: studio line → name → THE SERIES → enter. */
export default function Opening({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    const el = root.current;
    if (!el || prefersReducedMotion()) return onDone();
    gsap.to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut", onComplete: onDone });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";

    const el = root.current;
    let tl: gsap.core.Timeline | undefined;
    let fallback: number | undefined;
    if (el && !prefersReducedMotion()) {
      const q = gsap.utils.selector(el);
      tl = gsap.timeline({ delay: 0.2 });
      tl.from(q(".op-studio"), { opacity: 0, y: 10, duration: 0.6, ease: "power2.out" })
        .fromTo(q(".op-line"), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "expo.inOut" }, "<")
        .from(q(".op-char"), { opacity: 0, yPercent: 120, rotateX: -80, stagger: 0.045, duration: 0.9, ease: "expo.out" }, "-=0.4")
        .from(q(".op-series"), { opacity: 0, letterSpacing: "1.4em", duration: 1.2, ease: "expo.out" }, "-=0.5")
        .from(q(".op-roles"), { opacity: 0, y: 12, duration: 0.6 }, "-=0.6")
        .from(q(".op-enter"), { opacity: 0, scale: 0.9, duration: 0.6, ease: "back.out(2)" }, "-=0.2")
        .to(q(".op-glow"), { opacity: 1, scale: 1.15, duration: 2.4, ease: "sine.inOut" }, 0);
      // never hold visitors hostage: auto-continue
      fallback = window.setTimeout(finish, 7000);
    }
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      tl?.kill();
      window.clearTimeout(fallback);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={root}
      data-testid="opening"
      role="dialog"
      aria-label="Intro: MD Hasan Mahfuz, The Series"
      className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-ink [clip-path:inset(0_0_0_0)]"
    >
      <div className="op-glow pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red/25 opacity-40 blur-[120px]" aria-hidden="true" />
      <div className="relative text-center px-6 [perspective:800px]">
        <p className="op-studio eyebrow text-muted">A Mahfuz Academy Original</p>
        <div className="op-line mx-auto mt-5 h-px w-48 origin-left bg-red" aria-hidden="true" />
        <h2 className="display mt-8 text-[clamp(3.2rem,12vw,10rem)] text-cream" aria-label={NAME}>
          {NAME.split("").map((c, i) => (
            <span key={i} className="op-char inline-block" aria-hidden="true">
              {c === " " ? "\u00A0" : c}
            </span>
          ))}
        </h2>
        <p className="op-series mt-4 text-red font-semibold tracking-[0.7em] text-sm md:text-lg pl-[0.7em]">THE SERIES</p>
        <p className="op-roles mt-6 eyebrow text-soft">AI Trainer · Entrepreneur · AI Consultant</p>
        <button type="button" onClick={finish} className="op-enter btn btn-red mt-12" autoFocus>
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>
          Enter the series
        </button>
      </div>
      <button type="button" onClick={finish} className="absolute bottom-6 right-6 eyebrow text-muted hover:text-cream transition-colors">
        Skip intro ⏎
      </button>
    </div>
  );
}
