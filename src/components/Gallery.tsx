import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gallery as builtIn, galleryCategories, type GalleryCategory, type GalleryItem } from "../data/portfolio";
import { EpisodeHeader, Icon, SafeImg, assetUrl } from "./fx";
import { useReducedMotion } from "../hooks/useReducedMotion";

type Filter = "all" | GalleryCategory;
const PAGE = 24;
const label = (c: string) => c[0].toUpperCase() + c.slice(1);

export default function Gallery({ gallery = builtIn }: { gallery?: GalleryItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);
  const list = useMemo(() => (filter === "all" ? gallery : gallery.filter((g) => g.category === filter)), [filter, gallery]);

  useEffect(() => setShown(PAGE), [filter]);

  return (
    <section id="gallery" className="relative py-28 md:py-40 overflow-hidden">
      <div className="wrap">
        <EpisodeHeader episode="05" kicker="Behind the scenes" title={<>Moments &<br /><span className="text-red">milestones.</span></>} sub={`${gallery.length} snapshots from training rooms, mentorship programs, conferences and project milestones across the journey.`} />
      </div>

      <Ring items={gallery.filter((g) => g.category !== "training").concat(gallery.filter((g) => g.category === "training").filter((_, i) => i % 9 === 0)).slice(0, 14)} onOpen={(item) => { setFilter("all"); setOpen(gallery.indexOf(item)); }} />

      <div className="wrap mt-16">
        <div role="tablist" aria-label="Filter photos" className="flex flex-wrap gap-2 mb-8">
          {(["all", ...galleryCategories] as Filter[]).map((c) => (
            <button key={c} role="tab" type="button" aria-selected={filter === c} aria-controls="gallery-grid" className="tab" onClick={() => setFilter(c)}>
              {c === "all" ? "All photos" : label(c)} <span className="opacity-60">{c === "all" ? gallery.length : gallery.filter((g) => g.category === c).length}</span>
            </button>
          ))}
        </div>

        <ul id="gallery-grid" role="tabpanel" aria-label="Photos" className="columns-2 gap-3 md:columns-3 lg:columns-4 [&>li]:mb-3">
          {list.slice(0, shown).map((g, i) => (
            <li key={g.src} className="break-inside-avoid">
              <button type="button" data-testid="gallery-item" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-xl bg-ink-3 text-left" aria-label={`Open photo: ${g.caption}`}>
                <SafeImg src={g.thumb} alt={g.caption} loading="lazy" style={{ aspectRatio: g.ratio }} className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/95 via-ink/10 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="eyebrow text-red text-[0.6rem]">{g.category}</span>
                  <span className="mt-1 text-sm leading-snug line-clamp-3">{g.caption}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {shown < list.length && (
          <div className="mt-10 text-center">
            <button type="button" className="btn btn-ghost" onClick={() => setShown((s) => s + PAGE)}>
              Load more photos <span className="text-muted">({list.length - shown} more)</span>
            </button>
          </div>
        )}
      </div>

      {open !== null && <Lightbox items={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}

/** 360° CSS-3D carousel. Auto-rotates; drag or use the buttons to spin. */
function Ring({ items, onOpen }: { items: GalleryItem[]; onOpen: (g: GalleryItem) => void }) {
  const reduced = useReducedMotion();
  const ring = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const vel = useRef(0.08);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const step = 360 / items.length;

  useEffect(() => {
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (ring.current) io.observe(ring.current);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || !ring.current) return;
      if (!drag.current) {
        vel.current += ((reduced ? 0 : 0.08) - vel.current) * 0.02;
        angle.current += vel.current;
      }
      ring.current.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${angle.current}deg)`;
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [reduced]);

  const spin = (dir: number) => {
    vel.current = 0;
    angle.current += dir * step;
  };

  return (
    <div className="relative">
      <div
        className="relative mx-auto h-[320px] md:h-[420px] [perspective:1600px] cursor-grab active:cursor-grabbing touch-pan-y select-none [--r:300px] md:[--r:560px]"
        onPointerDown={(e) => (drag.current = { x: e.clientX, moved: false })}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) > 3) drag.current.moved = true;
          drag.current.x = e.clientX;
          angle.current += dx * 0.2;
          vel.current = dx * 0.2;
        }}
        onPointerUp={() => setTimeout(() => (drag.current = null))}
        onPointerLeave={() => (drag.current = null)}
        aria-label="Featured photos carousel"
        role="region"
      >
        <div ref={ring} className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d]">
          {items.map((g, i) => (
            <button
              key={g.src}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => !drag.current?.moved && onOpen(g)}
              className="absolute -left-[110px] -top-[75px] h-[150px] w-[220px] md:-left-[160px] md:-top-[105px] md:h-[210px] md:w-[320px] overflow-hidden rounded-xl border border-white/10 shadow-2xl [backface-visibility:hidden]"
              style={{ transform: `rotateY(${i * step}deg) translateZ(var(--r))` }}
            >
              <SafeImg src={g.thumb} alt="" loading="lazy" className="h-full w-full object-cover" draggable={false} />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
              <span className="absolute bottom-2 left-3 right-3 text-[0.7rem] leading-tight text-left line-clamp-2">{g.caption}</span>
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" />
      </div>
      <div className="mt-2 flex justify-center gap-3">
        <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-red hover:text-red" onClick={() => spin(1)} aria-label="Rotate carousel left">
          <Icon name="left" />
        </button>
        <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-red hover:text-red" onClick={() => spin(-1)} aria-label="Rotate carousel right">
          <Icon name="right" />
        </button>
      </div>
    </div>
  );
}

function Lightbox({ items, index, onIndex, onClose }: { items: GalleryItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const item = items[index];
  const go = useCallback((d: number) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={item.caption} className="fixed inset-0 z-[80] flex flex-col bg-ink/95 backdrop-blur-xl" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex items-center justify-between p-4 md:p-6">
        <p className="text-sm text-muted font-mono">
          {index + 1} / {items.length}
        </p>
        <button ref={closeBtn} type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-red" aria-label="Close photo">
          <Icon name="close" />
        </button>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-4 md:px-20 min-h-0" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <img key={item.src} src={assetUrl(item.full)} alt={item.caption} className="max-h-full max-w-full rounded-lg object-contain shadow-2xl" />
        <button type="button" onClick={() => go(-1)} className="absolute left-2 md:left-6 grid h-12 w-12 place-items-center rounded-full bg-ink/60 border border-line hover:border-red" aria-label="Previous photo">
          <Icon name="left" />
        </button>
        <button type="button" onClick={() => go(1)} className="absolute right-2 md:right-6 grid h-12 w-12 place-items-center rounded-full bg-ink/60 border border-line hover:border-red" aria-label="Next photo">
          <Icon name="right" />
        </button>
      </div>
      <div className="p-6 text-center">
        <p className="eyebrow text-red">{item.category}</p>
        <p className="mx-auto mt-2 max-w-3xl text-soft">{item.caption}</p>
      </div>
    </div>
  );
}
