import { describe, it, expect } from "vitest";
import { isSafeUrl, linkProps } from "./security";

describe("isSafeUrl", () => {
  it.each([
    "https://www.mahfuzacademy.site",
    "mailto:hasan.mahfuz@linkvisionsoft.com",
    "tel:+8801847347832",
    "#about",
    "/images/BMU_01.jpeg",
    "/assets/portrait-800.webp",
  ])("accepts %s", (u) => expect(isSafeUrl(u)).toBe(true));

  it.each([
    "javascript:alert(1)",
    " JavaScript:alert(1)",
    "java\tscript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox",
    "http://insecure.example.com",
    "//evil.example.com/x.js",
    "",
  ])("rejects %s", (u) => expect(isSafeUrl(u)).toBe(false));
});

describe("linkProps", () => {
  it("opens external https links in a new tab without opener/referrer leaks", () => {
    expect(linkProps("https://linkedin.com/in/x")).toEqual({
      href: "https://linkedin.com/in/x",
      target: "_blank",
      rel: "noopener noreferrer",
    });
  });
  it("keeps internal anchors and mailto in the same tab", () => {
    expect(linkProps("#contact")).toEqual({ href: "#contact" });
    expect(linkProps("mailto:a@b.co")).toEqual({ href: "mailto:a@b.co" });
  });
  it("neutralises unsafe urls", () => {
    expect(linkProps("javascript:alert(1)")).toEqual({ href: "#" });
  });
});
