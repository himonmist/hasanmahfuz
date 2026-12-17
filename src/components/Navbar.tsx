import { useEffect, useState } from "react";
import { navItems, academy } from "../data/portfolio";
import { Icon, SafeLink } from "./fx";

export default function Navbar() {
  const [active, setActive] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 400 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    navItems.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] btn btn-primary">
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${hidden && !open ? "-translate-y-full" : ""} ${
          scrolled ? "bg-ink/80 backdrop-blur-xl border-b border-line" : "bg-gradient-to-b from-ink/80 to-transparent"
        }`}
      >
        <div className="wrap flex h-[72px] items-center justify-between gap-6">
          <a href="#hero" className="group flex items-center gap-3" aria-label="MD Hasan Mahfuz — home">
            <span className="display grid h-9 w-9 place-items-center rounded-md bg-red text-xl text-white transition-transform group-hover:rotate-[-6deg]">HM</span>
            <span className="hidden sm:block leading-none">
              <span className="display block text-xl tracking-wide">Hasan Mahfuz</span>
              <span className="block text-[0.6rem] tracking-[0.42em] text-red font-semibold">THE SERIES</span>
            </span>
          </a>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navItems.slice(1).map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    aria-current={active === n.id ? "true" : undefined}
                    className={`relative px-3 py-2 text-sm transition-colors ${active === n.id ? "text-cream" : "text-muted hover:text-cream"}`}
                  >
                    {n.label}
                    <span className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left bg-red transition-transform duration-500 ${active === n.id ? "scale-x-100" : "scale-x-0"}`} />
                  </a>
                </li>
              ))}
              <li className="sr-only">
                <a href="#hero">Home</a>
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a href="#contact" className="btn btn-red !px-4 !py-2.5 text-sm hidden sm:inline-flex">
              <Icon name="calendar" className="h-4 w-4" /> Book a meeting
            </a>
            <button
              type="button"
              className="lg:hidden grid h-10 w-10 place-items-center rounded-md border border-line"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 bg-ink/97 backdrop-blur-xl transition-[opacity,visibility] duration-500 lg:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}
        aria-hidden={!open}
      >
        <nav aria-label="Mobile" className="wrap pt-28">
          <ul className="space-y-1">
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-2 group">
                  <span className="text-xs text-red font-mono">{n.episode}</span>
                  <span className="display text-5xl text-cream group-hover:text-red transition-colors">{n.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <SafeLink href={academy.url} tabIndex={open ? 0 : -1} className="btn btn-ghost mt-10">
            Mahfuz Academy <Icon name="external" className="h-4 w-4" />
          </SafeLink>
        </nav>
      </div>
    </>
  );
}
