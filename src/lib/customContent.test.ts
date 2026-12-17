import { describe, expect, it, vi } from "vitest";
import { loadCustomContent, mergeContent, parseCustomContent } from "./customContent";

const pic = (n: string, size: 640 | 1600) => `/uploads/${n.repeat(16).slice(0, 16)}-${size}.webp`;
const good = {
  version: 1,
  trainings: [
    { id: "t1", badge: "PharmaMind AI", title: "AI for Pharma Teams", org: "Acme Pharma", when: "10 Jan 2027", detail: "1 day · 40+ people", sector: "Corporate", cover: pic("a", 640) },
  ],
  gallery: [
    { id: "g1", thumb: pic("a", 640), full: pic("a", 1600), ratio: 1.5, caption: "PharmaMind AI — AI for Pharma Teams", category: "training" },
  ],
};

describe("parseCustomContent", () => {
  it("accepts well-formed content", () => {
    const c = parseCustomContent(good);
    expect(c.trainings).toHaveLength(1);
    expect(c.trainings[0]).toMatchObject({ badge: "PharmaMind AI", sector: "Corporate", cover: pic("a", 640) });
    expect(c.gallery[0]).toMatchObject({ src: pic("a", 1600), thumb: pic("a", 640), full: pic("a", 1600), category: "training" });
  });

  it("returns empty lists for anything that is not an object", () => {
    for (const bad of [null, 1, "x", [], undefined]) expect(parseCustomContent(bad)).toEqual({ trainings: [], gallery: [] });
  });

  it("drops entries whose image paths are not admin uploads", () => {
    const evil = ["https://evil.example/x.webp", "javascript:alert(1)", "/uploads/../index.html", "/uploads/aaaaaaaaaaaaaaaa-640.svg", "//evil.example/a.webp", "/images/x.jpg"];
    for (const p of evil) {
      const c = parseCustomContent({ ...good, gallery: [{ ...good.gallery[0], full: p }], trainings: [{ ...good.trainings[0], cover: p }] });
      expect(c.gallery, p).toHaveLength(0);
      expect(c.trainings[0].cover, p).toBeUndefined();
    }
  });

  it("drops entries with an unknown sector or category, or missing text", () => {
    const c = parseCustomContent({
      trainings: [{ ...good.trainings[0], sector: "Hacker" }, { ...good.trainings[0], title: "" }, { ...good.trainings[0], title: 5 }],
      gallery: [{ ...good.gallery[0], category: "secret" }, { ...good.gallery[0], ratio: "wide" }],
    });
    expect(c).toEqual({ trainings: [], gallery: [] });
  });

  it("caps long text and clamps the aspect ratio", () => {
    const c = parseCustomContent({ ...good, trainings: [{ ...good.trainings[0], title: "x".repeat(5000) }], gallery: [{ ...good.gallery[0], ratio: 99 }] });
    expect(c.trainings[0].title.length).toBeLessThanOrEqual(200);
    expect(c.gallery[0].ratio).toBe(4);
  });
});

describe("loadCustomContent", () => {
  it("reads /content/site.json without the HTTP cache", async () => {
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => good });
    const c = await loadCustomContent(f);
    expect(f).toHaveBeenCalledWith("/content/site.json", expect.objectContaining({ cache: "no-cache", credentials: "omit" }));
    expect(c.trainings).toHaveLength(1);
  });
  it("is empty when the file is missing or broken", async () => {
    expect(await loadCustomContent(vi.fn().mockResolvedValue({ ok: false }))).toEqual({ trainings: [], gallery: [] });
    expect(await loadCustomContent(vi.fn().mockRejectedValue(new Error("offline")))).toEqual({ trainings: [], gallery: [] });
    expect(await loadCustomContent(vi.fn().mockResolvedValue({ ok: true, json: async () => { throw new SyntaxError("bad"); } }))).toEqual({ trainings: [], gallery: [] });
  });
});

describe("mergeContent", () => {
  it("puts new admin content before the built-in lists", () => {
    const custom = parseCustomContent(good);
    const m = mergeContent(custom, [{ badge: "Old", title: "Old", org: "o", when: "w", detail: "d", sector: "Medical" }], []);
    expect(m.trainings.map((t) => t.badge)).toEqual(["PharmaMind AI", "Old"]);
    expect(m.gallery).toHaveLength(1);
  });
});
