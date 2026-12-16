import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Opening from "./components/Opening";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import { About, Experience, Projects } from "./components/Story";
import Training from "./components/Training";
import Gallery from "./components/Gallery";
import { Academy, Contact, Credentials, Footer } from "./components/Closing";
import { prefersReducedMotion } from "./hooks/useReducedMotion";

const INTRO_KEY = "hm-intro-seen";

export default function App() {
  const [intro, setIntro] = useState(() => {
    try {
      return sessionStorage.getItem(INTRO_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const endIntro = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* private mode */
    }
    setIntro(false);
  };

  // smooth scroll + scroll-triggered reveals (skipped for reduced motion)
  useEffect(() => {
    if (intro || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const html = document.documentElement;
    html.classList.add("js-motion");

    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // anchor links go through Lenis for a cinematic glide
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!;
      const el = id.length > 1 ? document.querySelector(id) : null;
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: id === "#hero" ? 0 : -20, duration: 1.6 });
      history.replaceState(null, "", id);
    };
    document.addEventListener("click", onClick);

    const triggers = ScrollTrigger.batch("[data-reveal]", {
      start: "top 88%",
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, overwrite: true }),
    });
    // safety net: never leave content hidden if a trigger misses
    const safety = window.setTimeout(() => ScrollTrigger.refresh(), 800);

    return () => {
      window.clearTimeout(safety);
      triggers.forEach((t) => t.kill());
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      html.classList.remove("js-motion");
    };
  }, [intro]);

  return (
    <>
      {intro && <Opening onDone={endIntro} />}
      <Navbar />
      <main id="main">
        <Hero ready={!intro} />
        <About />
        <Experience />
        <Projects />
        <Training />
        <Gallery />
        <Academy />
        <Credentials />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
