import { describe, it, expect } from "vitest";
import {
  profile, navItems, experience, projects, trainings, gallery,
  skillGroups, about, education, certifications, academy, galleryCategories, literacyMeter,
} from "./portfolio";
import { isSafeUrl } from "../lib/security";

function collectUrls(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => collectUrls(v, out));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === "string" && /^(url|href|link|src|thumb|full|calendly|email|phone|join)$/i.test(k)) out.push(v);
      else collectUrls(v, out);
    }
  }
  return out;
}

describe("profile", () => {
  it("presents MD Hasan Mahfuz with the requested roles", () => {
    expect(profile.name).toBe("MD Hasan Mahfuz");
    expect(profile.roles).toEqual(["AI Trainer", "Entrepreneur", "AI Consultant"]);
  });
  it("links to Mahfuz Academy and Calendly over https", () => {
    expect(academy.url).toBe("https://www.mahfuzacademy.site");
    expect(profile.calendly).toMatch(/^https:\/\/calendly\.com\/[\w-]+$/);
  });
});

describe("Mahfuz Academy", () => {
  it("only links into mahfuzacademy.site", () => {
    const urls = collectUrls(academy);
    expect(urls.length).toBeGreaterThanOrEqual(7);
    for (const u of urls) expect(u.startsWith("https://www.mahfuzacademy.site")).toBe(true);
  });
  it("describes the 4-step learning model", () => expect(academy.steps).toHaveLength(4));
  it("links to the Mahfuz Academy blog", () => {
    expect(academy.links).toContainEqual({ label: "Blog", url: "https://www.mahfuzacademy.site/blog" });
  });
});

describe("years of experience", () => {
  it("says 20+ everywhere, never 18+", () => {
    expect(JSON.stringify(about)).not.toMatch(/18\+/);
    expect(about.paragraphs[0]).toContain("20+ years");
  });
});

describe("AI Literacy Meter", () => {
  it("points at the meter on its own https subdomain", () => {
    expect(literacyMeter.url).toBe("https://ai-literacy-meter.hasanmahfuz.site/");
    expect(literacyMeter.label).toMatch(/ai literacy/i);
  });
});

describe("links", () => {
  const all = collectUrls({ profile, navItems, experience, projects, trainings, gallery, academy, literacyMeter });
  it("finds links to check", () => expect(all.length).toBeGreaterThan(100));
  it.each(all.map((u) => [u]))("%s is a safe url", (u) => expect(isSafeUrl(u)).toBe(true));
});

describe("contact details", () => {
  it("uses one phone number and a WhatsApp chat link", () => {
    expect(profile.phone).toBe("tel:+8801847347832");
    expect(profile.whatsapp).toBe("https://wa.me/8801847347832");
    expect(JSON.stringify(profile)).not.toContain("1716");
  });
  it("links only confirmed public project sites", () => {
    const linked = Object.fromEntries(projects.filter((p) => p.url).map((p) => [p.title, p.url]));
    expect(linked).toEqual({ "Binge TV Streaming": "https://binge.buzz", "Robi Career Portal": "https://www.robicareer.com" });
  });
});

describe("navigation", () => {
  it("has unique section ids covering the requested menu", () => {
    const ids = navItems.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ["hero", "about", "experience", "projects", "training", "gallery", "academy", "contact"])
      expect(ids).toContain(id);
  });
});

describe("content integrity", () => {
  it("keeps all 7 roles: current role first, then newest first", () => {
    expect(experience).toHaveLength(7);
    expect(experience[0].period).toMatch(/Present$/);
    const years = experience.slice(1).map((e) => e.startYear);
    expect([...years].sort((a, b) => b - a)).toEqual(years);
  });
  it("keeps all 6 projects", () => expect(projects).toHaveLength(6));
  it("keeps every training program with org and dates", () => {
    expect(trainings.length).toBeGreaterThanOrEqual(25);
    for (const t of trainings) {
      expect(t.title.trim()).not.toBe("");
      expect(t.org.trim()).not.toBe("");
      expect(t.when.trim()).not.toBe("");
    }
  });
  it("keeps every gallery photo exactly once, with a caption and known category", () => {
    const srcs = gallery.map((g) => g.src);
    expect(new Set(srcs).size).toBe(srcs.length);
    expect(gallery.length).toBeGreaterThanOrEqual(117);
    for (const g of gallery) {
      expect(/^\/(images|assets)\//.test(g.src)).toBe(true);
      expect(g.caption.trim()).not.toBe("");
      expect(galleryCategories).toContain(g.category);
    }
  });
  it("uses only real photos as training covers", () => {
    const known = new Set(gallery.flatMap((g) => [g.src, g.thumb]));
    for (const t of trainings) if (t.cover) expect(known.has(t.cover) || t.cover.startsWith("/assets/")).toBe(true);
  });
  it("keeps education, certifications and skills", () => {
    expect(education).toHaveLength(2);
    expect(certifications.length).toBeGreaterThanOrEqual(19);
    expect(skillGroups).toHaveLength(6);
  });
});
