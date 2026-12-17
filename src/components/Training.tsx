import { useMemo, useState } from "react";
import { trainings as builtIn, trainingSectors, type Training as Programme, type TrainingSector } from "../data/portfolio";
import { EpisodeHeader, Icon, SafeImg, Tilt } from "./fx";

type Filter = "All" | TrainingSector;

export default function Training({ trainings = builtIn }: { trainings?: Programme[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const list = useMemo(() => (filter === "All" ? trainings : trainings.filter((t) => t.sector === filter)), [filter, trainings]);
  const featured = builtIn[0];
  const tabs: Filter[] = ["All", ...trainingSectors];

  return (
    <section id="training" className="relative py-28 md:py-40 bg-ink-2">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red/50 to-transparent" aria-hidden="true" />
      <div className="wrap">
        <EpisodeHeader
          episode="04"
          kicker="Now streaming"
          title={<>AI training that<br /><span className="text-red">changes practice.</span></>}
          sub="Hands-on AI programs for doctors, government officers, pharma teams, NGOs and engineers — designed for the room, delivered in person."
        />

        {/* featured billboard */}
        <article data-reveal className="relative mb-14 overflow-hidden rounded-2xl border border-line min-h-[420px] flex items-end">
          <SafeImg src="/assets/smartdoc-2-1600.webp" alt="SmartDoc AI training session: How to Use AI & Tool Setup" className="absolute inset-0 h-full w-full object-cover object-[75%_35%]" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
          <div className="relative p-8 md:p-12 max-w-2xl">
            <p className="eyebrow text-red flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-red animate-[pulse-dot_1.6s_ease-in-out_infinite]" aria-hidden="true" /> Featured episode
            </p>
            <h3 className="display mt-3 text-5xl md:text-7xl">{featured.badge}</h3>
            <p className="mt-2 text-xl font-semibold">{featured.title}</p>
            <p className="mt-3 text-soft">{featured.org} · {featured.when} · {featured.detail}</p>
            <p className="mt-4 text-sm text-muted">Module 1 — How to Use AI & Tool Setup: what AI is, LLMs explained, mobile setup, speed prompting and a hands-on lab.</p>
          </div>
        </article>

        <div role="tablist" aria-label="Filter training by sector" className="flex flex-wrap gap-2 mb-10">
          {tabs.map((t) => {
            const n = t === "All" ? trainings.length : trainings.filter((x) => x.sector === t).length;
            return (
              <button key={t} role="tab" type="button" aria-selected={filter === t} aria-controls="training-grid" className="tab" onClick={() => setFilter(t)}>
                {t} <span className="opacity-60">{n}</span>
              </button>
            );
          })}
        </div>

        <ul id="training-grid" role="tabpanel" aria-label={`${filter} training programs`} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 [perspective:1400px]">
          {list.map((t) => (
            <li key={t.badge + t.when + t.title} data-testid="training-card">
              <Tilt className="card group h-full overflow-hidden flex flex-col" max={6}>
                <div className="relative aspect-[16/9] overflow-hidden bg-ink-3">
                  {t.cover ? (
                    <SafeImg src={t.cover} alt={`${t.badge} — ${t.title}`} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                  ) : (
                    <div className="h-full w-full grid place-items-center bg-[radial-gradient(circle_at_30%_30%,rgb(255_48_56/0.35),transparent_60%)]">
                      <Icon name="spark" className="h-12 w-12 text-red/70" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                  <span className="absolute left-4 top-4 rounded bg-ink/70 px-2 py-1 text-[0.65rem] font-semibold tracking-widest uppercase backdrop-blur">{t.sector}</span>
                </div>
                <div className="pop flex flex-1 flex-col p-6">
                  <p className="eyebrow text-red">{t.badge}</p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug">{t.title}</h3>
                  <p className="mt-2 text-sm text-soft">{t.org}</p>
                  <p className="mt-auto pt-5 flex items-center justify-between gap-3 text-xs text-muted border-t border-line mt-5">
                    <span className="flex items-center gap-1.5"><Icon name="calendar" className="h-3.5 w-3.5" />{t.when}</span>
                    <span className="text-right">{t.detail}</span>
                  </p>
                </div>
              </Tilt>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
