import { useState } from "react";
import { academy, literacyMeter, certifications, education, profile, skillGroups, stats } from "../data/portfolio";
import { CountUp, EpisodeHeader, Icon, SafeLink, Tilt, type IconName } from "./fx";

export function Academy() {
  return (
    <section id="academy" className="relative py-28 md:py-40 overflow-hidden">
      <div className="wrap">
        <div data-reveal className="relative overflow-hidden rounded-3xl border border-red/30 bg-[radial-gradient(ellipse_at_top_right,rgb(255_48_56/0.35),transparent_55%),linear-gradient(135deg,#1a0507,#07070a_60%)] p-8 md:p-16">
          <div className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full border border-red/20 [transform:rotateX(70deg)] animate-[spin-slow_30s_linear_infinite]" aria-hidden="true" />
          <div className="absolute -right-10 -bottom-40 display text-[18rem] leading-none text-outline select-none" aria-hidden="true">MA</div>
          <p className="eyebrow text-red flex items-center gap-3">
            <span className="inline-block h-px w-10 bg-red" aria-hidden="true" />
            Episode 06 · Spin-off
          </p>
          <p className="mt-6 eyebrow text-soft">{academy.name} · {academy.kicker}</p>
          <h2 className="display mt-3 max-w-4xl text-[clamp(3rem,7vw,6.5rem)]">
            Learn AI that works <span className="text-red">at your desk tomorrow.</span>
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-soft">{academy.text}</p>

          <div className="relative mt-12 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <ol className="grid gap-4 sm:grid-cols-2 [perspective:1000px]">
              {academy.steps.map((p, i) => (
                <li key={p.title}>
                  <Tilt className="card h-full p-6 bg-ink/40 backdrop-blur" max={8}>
                    <span className="display text-4xl text-red">0{i + 1}</span>
                    <h3 className="pop mt-3 text-lg font-semibold">{p.title}</h3>
                    <p className="mt-2 text-sm text-soft">{p.text}</p>
                  </Tilt>
                </li>
              ))}
            </ol>
            <article className="card relative flex flex-col overflow-hidden p-7 bg-ink/60 backdrop-blur">
              <p className="eyebrow text-red flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red animate-[pulse-dot_1.6s_ease-in-out_infinite]" aria-hidden="true" /> Enrolling now
              </p>
              <h3 className="display mt-4 text-5xl">{academy.course.title}</h3>
              <p className="mt-3 text-soft">{academy.course.text}</p>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Course details">
                {academy.course.meta.map((m) => (
                  <li key={m} className={`chip ${m === "Free" ? "!border-red !text-red" : ""}`}>{m}</li>
                ))}
              </ul>
              <SafeLink href={academy.course.url} className="btn btn-primary mt-auto self-start !mt-8">
                View the course <Icon name="arrow" className="h-4 w-4" />
              </SafeLink>
            </article>
          </div>

          <div className="relative mt-12 flex flex-wrap items-center gap-3">
            <SafeLink href={academy.url} className="btn btn-red text-base !px-7 !py-4">
              Visit Mahfuz Academy <Icon name="external" className="h-4 w-4" />
            </SafeLink>
            <SafeLink href={academy.join} className="btn btn-ghost">Join free</SafeLink>
            <SafeLink href={literacyMeter.url} className="btn btn-ghost !border-red/50 hover:!border-red">
              <Icon name="gauge" className="h-4 w-4 text-red" /> {literacyMeter.label}
              <span className="rounded-full bg-red/15 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-red">Free</span>
            </SafeLink>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-soft sm:ml-4">
              {academy.links.map((l) => (
                <li key={l.url}>
                  <SafeLink href={l.url} className="hover:text-cream underline-offset-4 hover:underline">{l.label}</SafeLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Credentials() {
  return (
    <section id="credentials" aria-labelledby="cred-title" className="relative py-28 md:py-32 bg-ink-2">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red/50 to-transparent" aria-hidden="true" />
      <div className="wrap">
        <p className="eyebrow text-red flex items-center gap-3" data-reveal>
          <span className="inline-block h-px w-10 bg-red" aria-hidden="true" /> Bonus features
        </p>
        <h2 id="cred-title" className="display mt-4 text-[clamp(2.6rem,6vw,5rem)]" data-reveal>
          Skills, education & credentials
        </h2>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((g) => (
            <div key={g.title} className="card p-6" data-reveal>
              <h3 className="font-semibold">{g.title}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li key={s} className="chip">{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div data-reveal>
            <h3 className="eyebrow text-soft flex items-center gap-2"><Icon name="cap" className="h-4 w-4 text-red" /> Education</h3>
            <ul className="mt-6 space-y-4">
              {education.map((e) => (
                <li key={e.degree} className="card p-6">
                  <p className="font-semibold">{e.degree}</p>
                  <p className="mt-1 text-sm text-soft">{e.school}</p>
                  <p className="mt-2 text-xs text-muted">{e.when}</p>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <h3 className="eyebrow text-soft flex items-center gap-2"><Icon name="award" className="h-4 w-4 text-red" /> Certifications & training</h3>
            <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
              {certifications.map((c) => (
                <li key={c.name} className="border-b border-line py-3.5">
                  <p className="text-sm font-medium">{c.name}</p>
                  <p className="mt-0.5 text-xs text-muted">{c.issuer}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const [calendar, setCalendar] = useState(false);
  const channels: { icon: IconName; label: string; value: string; href: string }[] = [
    { icon: "mail", label: "Email", value: profile.emailLabel, href: profile.email },
    { icon: "whatsapp", label: "WhatsApp", value: `Chat on WhatsApp · ${profile.phoneLabel}`, href: profile.whatsapp },
    { icon: "phone", label: "Phone", value: profile.phoneLabel, href: profile.phone },
    { icon: "linkedin", label: "LinkedIn", value: "md-hasan-mahfuz", href: profile.linkedin },
    { icon: "github", label: "GitHub", value: "himonmist", href: profile.github },
  ];
  const calendlySrc = `${profile.calendly}?hide_gdpr_banner=1&background_color=0e0e13&text_color=f5f2ee&primary_color=ff3038`;

  return (
    <section id="contact" className="relative py-28 md:py-40 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgb(179_18_27/0.35),transparent_70%)]" aria-hidden="true" />
      <div className="wrap relative">
        <EpisodeHeader episode="07" kicker="To be continued…" title={<>Let's build the<br /><span className="text-red">next episode.</span></>} sub="Available for CTO consulting, AI training engagements, startup mentoring and enterprise software architecture advisory." />

        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {channels.map((c) => (
                <li key={c.label} data-reveal>
                  <SafeLink href={c.href} className="card group flex items-center gap-4 p-5 transition-colors hover:border-red/50">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-red/10 text-red transition-colors group-hover:bg-red group-hover:text-white">
                      <Icon name={c.icon} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs text-muted">{c.label}</span>
                      <span className="block truncate font-medium">{c.value}</span>
                    </span>
                    <Icon name="arrow" className="ml-auto h-5 w-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-red" />
                  </SafeLink>
                </li>
              ))}
            </ul>
            <dl className="mt-10 grid grid-cols-2 gap-6" data-reveal>
              {stats.slice(0, 2).map((s) => (
                <div key={s.label}>
                  <dt className="text-xs text-muted">{s.label}</dt>
                  <dd className="display text-5xl"><CountUp to={s.value} suffix={s.suffix} /></dd>
                </div>
              ))}
            </dl>
          </div>

          <div data-reveal className="card overflow-hidden min-h-[560px] flex flex-col">
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <p className="flex items-center gap-2 font-semibold"><Icon name="calendar" className="h-5 w-5 text-red" /> Book a meeting</p>
              <SafeLink href={profile.calendly} className="text-xs text-muted hover:text-cream inline-flex items-center gap-1">
                Open in Calendly <Icon name="external" className="h-3.5 w-3.5" />
              </SafeLink>
            </div>
            {calendar ? (
              <iframe
                title="Book a meeting with MD Hasan Mahfuz (Calendly)"
                src={calendlySrc}
                className="w-full flex-1 min-h-[640px] bg-ink-2"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 p-10 text-center">
                <div className="grid h-20 w-20 place-items-center rounded-2xl bg-red/10 text-red"><Icon name="calendar" className="h-10 w-10" /></div>
                <div>
                  <p className="display text-4xl">Pick a time that works</p>
                  <p className="mt-2 max-w-sm text-sm text-soft">30-minute call for AI training, consulting or mentorship. The scheduler loads from Calendly when you open it.</p>
                </div>
                <button type="button" className="btn btn-red" onClick={() => setCalendar(true)} aria-label="Load booking calendar">
                  <Icon name="calendar" className="h-4 w-4" /> Show available times
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line py-10">
      <div className="wrap flex flex-col gap-6 md:flex-row md:items-center md:justify-between text-sm text-muted">
        <p className="flex items-center gap-3">
          <span className="display grid h-8 w-8 place-items-center rounded bg-red text-white">HM</span>
          © {new Date().getFullYear()} MD Hasan Mahfuz · The Series
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <SafeLink href={academy.url} className="hover:text-cream">Mahfuz Academy</SafeLink>
          <SafeLink href={profile.linkedin} className="hover:text-cream">LinkedIn</SafeLink>
          <SafeLink href={profile.github} className="hover:text-cream">GitHub</SafeLink>
          <SafeLink href={profile.whatsapp} className="hover:text-cream">WhatsApp</SafeLink>
          <SafeLink href={profile.email} className="hover:text-cream">Email</SafeLink>
          <a href="#hero" className="hover:text-cream">Back to top ↑</a>
        </nav>
      </div>
    </footer>
  );
}

/** Always-available WhatsApp shortcut. */
export function WhatsAppButton() {
  return (
    <SafeLink
      href={profile.whatsapp}
      aria-label="Chat with MD Hasan Mahfuz on WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-5px_rgb(37_211_102/0.6)] transition-transform hover:scale-110"
    >
      <Icon name="whatsapp" className="h-7 w-7" />
    </SafeLink>
  );
}
