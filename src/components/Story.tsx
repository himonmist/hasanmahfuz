import { about, experience, projects, profile } from "../data/portfolio";
import { EpisodeHeader, Icon, SafeImg, SafeLink, Tilt, type IconName } from "./fx";

export function About() {
  return (
    <section id="about" className="relative py-28 md:py-40">
      <div className="wrap">
        <EpisodeHeader episode="01" kicker="The Pilot" title={<>Technology leader.<br /><span className="text-red">AI educator.</span></>} />
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20 items-start">
          <div>
            <p className="text-2xl md:text-3xl leading-snug text-cream font-medium" data-reveal>
              {about.paragraphs[0]}
            </p>
            {about.paragraphs.slice(1).map((p) => (
              <p key={p.slice(0, 20)} className="mt-6 text-lg leading-relaxed text-soft" data-reveal>
                {p}
              </p>
            ))}
            <p className="mt-8 flex items-center gap-2 text-sm text-muted" data-reveal>
              <Icon name="pin" className="h-4 w-4 text-red" /> {profile.location}
            </p>
          </div>
          <div data-reveal className="[perspective:1200px]">
            <Tilt className="rounded-2xl overflow-hidden" max={6}>
              <SafeImg src="/assets/smartdoc-6-1600.webp" alt="MD Hasan Mahfuz explaining how large language models work on a whiteboard" className="aspect-[4/5] w-full object-cover object-[62%_center]" loading="lazy" width={800} height={1000} />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
              <div className="pop absolute bottom-6 left-6 right-6">
                <p className="eyebrow text-red">Behind the scenes</p>
                <p className="display text-3xl mt-1">SmartDoc AI · 65+ doctors</p>
              </div>
            </Tilt>
          </div>
        </div>

        <ul className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {about.focus.map((f, i) => (
            <li key={f.title} data-reveal className="[perspective:1000px]">
              <Tilt className="card h-full p-7" max={8}>
                <span className="text-xs font-mono text-muted">0{i + 1}</span>
                <span className="pop mt-6 grid h-12 w-12 place-items-center rounded-xl bg-red/10 text-red">
                  <Icon name={f.icon as IconName} className="h-6 w-6" />
                </span>
                <h3 className="mt-6 text-xl font-semibold">{f.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-soft">{f.text}</p>
              </Tilt>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className="relative py-28 md:py-40 bg-ink-2">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red/50 to-transparent" aria-hidden="true" />
      <div className="wrap">
        <EpisodeHeader episode="02" kicker="Seasons" title={<>Twenty years.<br />Seven seasons.</>} sub="From billing engineer to CTO and AI trainer — delivering impact across telecom, ERP, HRTech and EdTech in Bangladesh, Cambodia and Malaysia." />
        <ol className="relative">
          <span className="absolute left-[19px] md:left-[calc(9rem+19px)] top-2 bottom-2 w-px bg-gradient-to-b from-red via-white/15 to-transparent" aria-hidden="true" />
          {experience.map((r, i) => (
            <li key={r.company} data-reveal className="relative grid gap-4 pb-14 md:grid-cols-[9rem_1fr] md:gap-0">
              <p className="hidden md:block pt-2 pr-6 text-right text-sm text-muted">{r.period}</p>
              <div className="relative pl-14">
                <span className={`absolute left-[12px] top-2.5 h-[15px] w-[15px] rounded-full border-2 ${i === 0 ? "border-red bg-red shadow-[0_0_20px_4px_rgb(255_48_56/0.6)]" : "border-white/30 bg-ink"}`} aria-hidden="true" />
                <p className="eyebrow text-red">Season {experience.length - i}{i === 0 && " · Now airing"}</p>
                <p className="md:hidden mt-1 text-sm text-muted">{r.period}</p>
                <h3 className="mt-2 text-2xl md:text-3xl font-semibold">{r.title}</h3>
                <p className="mt-1 text-soft">{r.company}</p>
                <p className="mt-4 max-w-3xl leading-relaxed text-soft/90">{r.text}</p>
                {r.highlights && (
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label="Highlights">
                    {r.highlights.map((h) => (
                      <li key={h} className="chip">{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Projects() {
  return (
    <section id="projects" className="relative py-28 md:py-40 overflow-hidden">
      <div className="wrap">
        <EpisodeHeader episode="03" kicker="Originals" title={<>Platforms in<br /><span className="text-red">production.</span></>} sub="Enterprise-grade platforms delivered for industry leaders — powering thousands of daily users across telecom, HR and digital services." />
      </div>
      <ul className="no-scrollbar wrap flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6 [perspective:1400px]" aria-label="Projects">
        {projects.map((p) => (
          <li key={p.no} data-reveal className="snap-start shrink-0 w-[82%] sm:w-[46%] lg:w-[31.5%]">
            <Tilt className="card group h-full min-h-[440px] overflow-hidden p-8 flex flex-col" max={7}>
              <span className="absolute -right-4 -top-10 display text-[11rem] text-outline leading-none transition-colors group-hover:[-webkit-text-stroke-color:rgb(255_48_56/0.5)]" aria-hidden="true">
                {p.no}
              </span>
              <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red to-transparent scale-x-0 origin-left transition-transform duration-700 group-hover:scale-x-100" aria-hidden="true" />
              <p className="eyebrow text-red relative">An HM Original</p>
              <div className="pop mt-auto relative">
                <p className="text-sm text-muted">{p.client}</p>
                <h3 className="display mt-2 text-5xl">{p.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-soft">{p.text}</p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                  {p.stack.map((s) => (
                    <li key={s} className="chip">{s}</li>
                  ))}
                </ul>
                {p.url && (
                  <SafeLink href={p.url} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cream hover:text-red">
                    Visit {new URL(p.url).hostname} <Icon name="external" className="h-4 w-4" />
                  </SafeLink>
                )}
              </div>
            </Tilt>
          </li>
        ))}
        <li className="shrink-0 w-4" aria-hidden="true" />
      </ul>
      <p className="wrap mt-4 text-sm text-muted flex items-center gap-2">
        <Icon name="arrow" className="h-4 w-4" /> Swipe or scroll for more
      </p>
    </section>
  );
}
