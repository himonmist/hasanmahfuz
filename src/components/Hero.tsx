import { lazy, Suspense, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile, stats, academy } from "../data/portfolio";
import { CountUp, Icon, SafeLink, useMagnetic } from "./fx";
import { useReducedMotion } from "../hooks/useReducedMotion";

const NeuralGlobe = lazy(() => import("./NeuralGlobe"));

const orgs = ["JICA", "Asian Development Bank", "NAPD", "Dhaka Medical College", "Bangladesh Medical University", "NIOH", "ISACA Dhaka", "BLAST", "Renata Pharma", "Popular Pharma", "Opsonin Pharma", "Aristo Pharma", "NASA Space Apps", "World Bank · BHTPA", "Antler", "Robi Axiata"];

export default function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const cta = useMagnetic<HTMLAnchorElement>(0.2);

  // entrance timeline + scroll parallax
  useEffect(() => {
    const el = root.current;
    if (!el || !ready || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from(".h-portrait", { opacity: 0, y: 80, scale: 1.08, duration: 1.8 })
        .from(".h-bgword", { opacity: 0, xPercent: 12, duration: 2 }, 0)
        .from(".h-eyebrow", { opacity: 0, y: 20, duration: 1 }, 0.3)
        .from(".h-line > span", { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0.35)
        .from(".h-role", { opacity: 0, y: 16, stagger: 0.12, duration: 0.8 }, 0.9)
        .from(".h-fade", { opacity: 0, y: 24, stagger: 0.08, duration: 1 }, 1.1)
        .from(".h-chip", { opacity: 0, scale: 0.6, stagger: 0.12, duration: 1, ease: "back.out(1.8)" }, 1.3);

      gsap.to(".h-portrait", { yPercent: 14, scale: 1.04, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".h-bgword", { xPercent: -18, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".h-copy", { y: -80, opacity: 0.2, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
    }, el);

    // pointer parallax on the portrait layers (3D depth)
    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]"));
    const move = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => {
        const d = Number(l.dataset.depth);
        gsap.to(l, { x: -x * d, y: -y * d * 0.6, rotateY: x * d * 0.08, duration: 1.2, ease: "power3.out" });
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      ctx.revert();
      window.removeEventListener("pointermove", move);
    };
  }, [ready, reduced]);

  return (
    <section ref={root} id="hero" aria-label="Introduction" className="grain relative min-h-[100svh] overflow-hidden bg-ink">
      {/* backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_72%_42%,rgb(179_18_27/0.55),transparent_65%)]" aria-hidden="true" />
      <div className="absolute inset-0 [perspective:1200px]" aria-hidden="true">
        <p data-depth="30" className="h-bgword display text-outline absolute top-[8%] right-[-4%] whitespace-nowrap text-[clamp(10rem,30vw,30rem)] leading-none select-none">
          MAHFUZ
        </p>
      </div>
      {!reduced && (
        <div data-depth="-24" className="absolute right-[-18%] top-[2%] h-[95%] w-[95%] md:right-[-6%] md:top-[0%] md:w-[70%] md:h-[100%] opacity-90" aria-hidden="true">
          <Suspense fallback={null}>{ready && <NeuralGlobe className="h-full w-full" />}</Suspense>
        </div>
      )}

      {/* portrait */}
      <div data-depth="14" className="h-portrait pointer-events-none absolute top-14 right-[-10%] h-[50svh] sm:right-[2%] md:top-auto md:bottom-10 md:right-[2%] md:h-[min(90svh,62vw)] lg:right-[5%] aspect-[836/1102]">
        <img
          src="/assets/portrait-1100.webp"
          srcSet="/assets/portrait-480.webp 480w, /assets/portrait-800.webp 800w, /assets/portrait-1100.webp 1100w"
          sizes="(min-width: 768px) 46vw, 80vw"
          alt="MD Hasan Mahfuz presenting an AI training session"
          width={836}
          height={1102}
          fetchPriority="high"
          className="h-full w-full object-contain object-bottom drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)] [mask-image:linear-gradient(to_bottom,black_72%,transparent_99%)]"
        />
      </div>

      {/* floating 3D chips */}
      <div className="hidden md:block" aria-hidden="true">
        <div data-depth="40" className="h-chip absolute right-[34%] top-[30%] card !rounded-full px-4 py-2 text-sm backdrop-blur-md bg-ink/50 animate-[float-y_6s_ease-in-out_infinite]">
          <span className="text-red font-bold">1,500+</span> trained in AI
        </div>
        <div data-depth="55" className="h-chip absolute right-[6%] top-[46%] card !rounded-full px-4 py-2 text-sm backdrop-blur-md bg-ink/50 animate-[float-y_7s_ease-in-out_infinite_1s]">
          JICA-certified <span className="text-red font-bold">TOT</span>
        </div>
        <div data-depth="35" className="h-chip absolute right-[28%] bottom-[22%] card !rounded-full px-4 py-2 text-sm backdrop-blur-md bg-ink/50 animate-[float-y_5s_ease-in-out_infinite_.5s]">
          CTO · <span className="text-red font-bold">20+</span> years
        </div>
      </div>

      {/* bottom fade */}
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-ink via-ink/80 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-ink via-ink/90 to-transparent md:inset-y-0 md:left-0 md:right-auto md:h-auto md:w-[60%] md:bg-gradient-to-r md:via-ink/70" aria-hidden="true" />

      {/* copy */}
      <div className="h-copy wrap relative z-10 flex min-h-[100svh] flex-col justify-end pb-24 pt-[46svh] md:justify-center md:pb-20 md:pt-28">
        <p className="h-eyebrow eyebrow flex items-center gap-2 text-soft">
          <span className="h-2 w-2 rounded-full bg-red animate-[pulse-dot_1.6s_ease-in-out_infinite]" aria-hidden="true" />
          Now streaming · {profile.availability}
        </p>
        <h1 className="display mt-5 text-[clamp(4rem,min(10vw,15svh),9.5rem)]">
          <span className="h-line block overflow-hidden pb-1">
            <span className="block">MD Hasan</span>
          </span>{" "}
          <span className="h-line block overflow-hidden pb-2">
            <span className="block text-gradient">Mahfuz</span>
          </span>
        </h1>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-lg md:text-2xl font-semibold">
          {profile.roles.map((r, i) => (
            <span key={r} className="h-role flex items-center gap-3">
              {i > 0 && <span className="h-1.5 w-1.5 rounded-full bg-red" aria-hidden="true" />}
              {r}
            </span>
          ))}
        </p>
        <p className="h-fade mt-4 flex flex-wrap gap-x-3 text-sm text-muted">
          <span className="rounded border border-white/25 px-1.5 text-[0.7rem] leading-5 text-soft">CTO</span>
          <span>Since 2007</span>
          <span aria-hidden="true">·</span>
          <span>Bangladesh · Malaysia · Cambodia · Japan</span>
        </p>
        <p className="h-fade mt-5 max-w-xl text-base md:text-lg leading-relaxed text-soft">{profile.intro}</p>
        <div className="h-fade mt-8 flex flex-wrap items-center gap-3">
          <a ref={cta} href="#about" className="btn btn-primary">
            <Icon name="play" className="h-4 w-4" /> Watch the story
          </a>
          <a href="#contact" className="btn btn-ghost">
            <Icon name="calendar" className="h-4 w-4" /> Book a meeting
          </a>
          <SafeLink href={academy.url} className="btn text-soft hover:text-cream !px-2">
            Mahfuz Academy <Icon name="external" className="h-4 w-4" />
          </SafeLink>
        </div>
        <dl className="h-fade mt-8 grid max-w-2xl grid-cols-2 gap-6 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="border-l border-red/60 pl-4">
              <dt className="sr-only">{s.label}</dt>
              <dd className="display text-4xl md:text-5xl text-cream">
                <CountUp to={s.value} suffix={s.suffix} />
              </dd>
              <dd className="mt-1 text-xs leading-snug text-muted">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* organisations marquee */}
      <div className="absolute inset-x-0 bottom-0 z-10 border-t border-line bg-ink/70 backdrop-blur-sm py-3 overflow-hidden" aria-label="Organisations trained and served">
        <div className="flex w-max animate-[marquee_45s_linear_infinite] gap-10 pr-10">
          {[...orgs, ...orgs].map((o, i) => (
            <span key={i} className="eyebrow whitespace-nowrap text-muted" aria-hidden={i >= orgs.length}>
              {o} <span className="text-red ml-10">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
