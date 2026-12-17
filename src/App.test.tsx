import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, within, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { navItems, profile, gallery, trainings, academy, literacyMeter } from "./data/portfolio";

async function enterSite() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: /skip intro/i }));
  return user;
}

describe("Opening sequence", () => {
  beforeEach(() => sessionStorage.clear());

  it("shows the series title card first", () => {
    render(<App />);
    const intro = screen.getByTestId("opening");
    expect(within(intro).getByText(/^the series$/i)).toBeInTheDocument();
  });

  it("can be skipped with the keyboard", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.keyboard("{Escape}");
    expect(screen.queryByTestId("opening")).not.toBeInTheDocument();
  });
});

describe("Site", () => {
  beforeEach(() => sessionStorage.clear());

  it("renders every menu section", async () => {
    await enterSite();
    const nav = screen.getByRole("navigation", { name: /main/i });
    for (const item of navItems) {
      expect(within(nav).getAllByRole("link", { name: new RegExp(item.label, "i") }).length).toBeGreaterThan(0);
      expect(document.getElementById(item.id)).not.toBeNull();
    }
  });

  it("introduces MD Hasan Mahfuz with the requested roles", async () => {
    await enterSite();
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveTextContent(/md hasan mahfuz/i);
    for (const r of profile.roles) expect(screen.getAllByText(new RegExp(r, "i")).length).toBeGreaterThan(0);
  });

  it("links to Mahfuz Academy safely in a new tab", async () => {
    await enterSite();
    const links = screen.getAllByRole("link", { name: /mahfuz academy/i });
    expect(links.length).toBeGreaterThan(0);
    for (const l of links) {
      expect(l).toHaveAttribute("href", academy.url);
      expect(l).toHaveAttribute("rel", "noopener noreferrer");
      expect(l).toHaveAttribute("target", "_blank");
    }
  });

  it("offers the AI Literacy Meter and the academy blog", async () => {
    await enterSite();
    const meter = screen.getAllByRole("link", { name: /ai literacy/i });
    expect(meter.length).toBeGreaterThan(0);
    for (const l of meter) {
      expect(l).toHaveAttribute("href", literacyMeter.url);
      expect(l).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(screen.getByRole("link", { name: /^blog$/i })).toHaveAttribute("href", "https://www.mahfuzacademy.site/blog");
  });

  it("shows programmes and photos added in the admin panel", async () => {
    const up = (n: string, w: number) => `/uploads/${n.repeat(16)}-${w}.webp`;
    const site = {
      trainings: [{ badge: "PharmaMind AI", title: "AI for Pharma Sales Teams", org: "Acme Pharma", when: "10 Jan 2027", detail: "1 day · 40+ reps", sector: "Corporate", cover: up("a", 640) }],
      gallery: [{ thumb: up("a", 640), full: up("a", 1600), ratio: 1.5, caption: "PharmaMind AI session", category: "training" }],
    };
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => site } as Response);
    await enterSite();
    expect(await screen.findByText("AI for Pharma Sales Teams")).toBeInTheDocument();
    expect(screen.getAllByTestId("training-card")).toHaveLength(trainings.length + 1);
    expect(screen.getAllByTestId("training-card")[0]).toHaveTextContent("PharmaMind AI");
    expect(screen.getAllByTestId("gallery-item")[0]).toHaveAccessibleName(/PharmaMind AI session/);
    spy.mockRestore();
  });

  it("every external link is protected with noopener noreferrer", async () => {
    await enterSite();
    for (const a of Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="http"]'))) {
      expect(a.getAttribute("href")).toMatch(/^https:\/\//);
      expect(a.rel).toBe("noopener noreferrer");
    }
  });

  it("offers WhatsApp contact safely", async () => {
    await enterSite();
    const links = screen.getAllByRole("link", { name: /whatsapp/i });
    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const l of links) {
      expect(l).toHaveAttribute("href", "https://wa.me/8801847347832");
      expect(l).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("does not load Calendly until the visitor asks for it", async () => {
    const user = await enterSite();
    expect(document.querySelector("iframe")).toBeNull();
    await user.click(screen.getByRole("button", { name: /load booking calendar/i }));
    const frame = document.querySelector("iframe")!;
    expect(frame.src.startsWith(profile.calendly)).toBe(true);
    expect(frame.getAttribute("sandbox")).toContain("allow-scripts");
    expect(frame.getAttribute("sandbox")).not.toContain("allow-top-navigation");
  });
});

describe("AI Training", () => {
  beforeEach(() => sessionStorage.clear());

  it("lists every program and filters by sector", async () => {
    const user = await enterSite();
    const section = document.getElementById("training")!;
    expect(within(section).getAllByTestId("training-card")).toHaveLength(trainings.length);
    await user.click(within(section).getByRole("tab", { name: /government/i }));
    const gov = trainings.filter((t) => t.sector === "Government").length;
    expect(within(section).getAllByTestId("training-card")).toHaveLength(gov);
  });
});

describe("Gallery", () => {
  beforeEach(() => sessionStorage.clear());

  it("filters by category", async () => {
    const user = await enterSite();
    const section = document.getElementById("gallery")!;
    await user.click(within(section).getByRole("tab", { name: /achievement/i }));
    const expected = gallery.filter((g) => g.category === "achievement").length;
    expect(within(section).getAllByTestId("gallery-item")).toHaveLength(expected);
  });

  it("keeps every photo reachable via load more", async () => {
    const user = await enterSite();
    const section = document.getElementById("gallery")!;
    let more = within(section).queryByRole("button", { name: /load more/i });
    while (more) {
      await user.click(more);
      more = within(section).queryByRole("button", { name: /load more/i });
    }
    expect(within(section).getAllByTestId("gallery-item")).toHaveLength(gallery.length);
  });

  it("opens a keyboard-friendly lightbox", async () => {
    const user = await enterSite();
    const section = document.getElementById("gallery")!;
    await user.click(within(section).getAllByTestId("gallery-item")[0]);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(within(dialog).getByText(gallery[0].caption)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(within(screen.getByRole("dialog")).getByText(new RegExp(`2 / ${gallery.length}`))).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
