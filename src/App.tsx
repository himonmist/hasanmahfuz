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
import { Academy, Contact, Credentials, Footer, WhatsAppButton } from "./components/Closing";
import { prefersReducedMotion } from "./hooks/useReducedMotion";
import { gallery as builtInGallery, trainings as builtInTrainings } from "./data/portfolio";
import { loadCustomContent, mergeContent, type CustomContent } from "./lib/customContent";

const INTRO_KEY = "hm-intro-seen";

const BUILT_IN: CustomContent = { trainings: builtInTrainings, gallery: builtInGallery };

export default function App() {
  const [content, setContent] = useState<CustomContent>(BUILT_IN);
  useEffect(() => {
    let live = true;
    loadCustomContent().then((custom) => {
      if (live && (custom.trainings.length || custom.gallery.length)) setContent(mergeContent(custom, builtInTrainings, builtInGallery));
    });
    return () => { live = false; };
  }, []);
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

    // Reveal anything that is on screen or already scrolled past. Layout-independent, so
    // anchor jumps and late-loading images never leave a section hidden.
    const pending = new Set(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    let raf = 0;
    const sweep = () => {
      raf = 0;
      const limit = window.innerHeight;
      const shown = [...pending].filter((el) => el.getBoundingClientRect().top < limit);
      if (!shown.length) return;
      shown.forEach((el) => {
        pending.delete(el);
        io.unobserve(el);
      });
      // Content already scrolled past appears at once; only what is on screen animates,
      // so a long jump never queues a slow stagger in front of the visible section.
      const passed = shown.filter((el) => el.getBoundingClientRect().bottom <= 0);
      const inView = shown.filter((el) => !passed.includes(el));
      if (passed.length) gsap.set(passed, { opacity: 1, y: 0, overwrite: true });
      if (inView.length)
        gsap.to(inView, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: Math.min(0.06, 0.45 / inView.length), overwrite: true });
    };
    const schedule = () => { if (!raf && pending.size) raf = requestAnimationFrame(sweep); };
    const io = new IntersectionObserver(schedule, { rootMargin: "0px" });
    pending.forEach((el) => io.observe(el));
    window.addEventListener("scroll", schedule, { passive: true });
    schedule();
    const safety = window.setTimeout(() => ScrollTrigger.refresh(), 800);

    return () => {
      window.clearTimeout(safety);
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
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
        <Training trainings={content.trainings} />
        <Gallery gallery={content.gallery} />
        <Academy />
        <Credentials />
        <Contact />
      </main>
      <Footer />
      {!intro && <WhatsAppButton />}
    </>
  );
}
