import { describe, it, expect } from "vitest";
import { securityHeaders, csp, htaccess } from "../../security-headers.mjs";

const directives = Object.fromEntries(
  csp.split(";").map((d: string) => d.trim()).filter(Boolean).map((d: string) => { const [k, ...v] = d.split(/\s+/); return [k, v]; }),
);

describe("Content-Security-Policy", () => {
  it("never allows inline or eval'd script", () => {
    expect(csp).not.toMatch(/unsafe-inline|unsafe-eval|unsafe-hashes|\*/);
    expect(directives["script-src"]).toEqual(["'self'"]);
  });
  it("denies by default and blocks plugins, base hijacking and framing", () => {
    expect(directives["default-src"]).toEqual(["'none'"]);
    expect(directives["object-src"]).toEqual(["'none'"]);
    expect(directives["base-uri"]).toEqual(["'none'"]);
    expect(directives["frame-ancestors"]).toEqual(["'none'"]);
    expect(directives["form-action"]).toEqual(["'none'"]);
  });
  it("only frames Calendly", () => {
    expect(directives["frame-src"]).toEqual(["https://calendly.com"]);
  });
  it("loads styles, fonts and images from this site only", () => {
    expect(directives["style-src"]).toEqual(["'self'"]);
    expect(directives["font-src"]).toEqual(["'self'"]);
    expect(directives["img-src"]).toEqual(["'self'"]);
  });
});

describe("security headers", () => {
  it("sets the hardening headers", () => {
    expect(securityHeaders["Strict-Transport-Security"]).toMatch(/max-age=\d{8,}/);
    expect(securityHeaders["X-Content-Type-Options"]).toBe("nosniff");
    expect(securityHeaders["X-Frame-Options"]).toBe("DENY");
    expect(securityHeaders["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(securityHeaders["Cross-Origin-Opener-Policy"]).toBe("same-origin");
    expect(securityHeaders["Permissions-Policy"]).toMatch(/camera=\(\)/);
  });
});

describe(".htaccess", () => {
  const h = htaccess();
  it("forces HTTPS and the canonical host", () => {
    expect(h).toMatch(/RewriteCond %\{HTTPS\} !=on/);
    expect(h).toMatch(/https:\/\/hasanmahfuz\.site/);
  });
  it("disables directory listing and hides dotfiles, sources and maps", () => {
    expect(h).toMatch(/Options -Indexes/);
    expect(h).toMatch(/\\\.\(\?!well-known\)/);
    expect(h).toMatch(/map\|md\|ts\|tsx/);
  });
  it("blocks leftover archives, backups and stray pages but serves the site", () => {
    const rules = [...h.matchAll(/^\s*RewriteRule (\S+) - \[F,L(,NC)?\]/gm)].map((m) => new RegExp(m[1].replace(/\\\\/g, "\\"), m[2] ? "i" : ""));
    const blocked = (path: string) => rules.some((r) => r.test(path));
    for (const p of ["hasanmahfuz-site.zip", "hasanmahfuz-update.ZIP", "backup.tar.gz", "site.7z", "a.rar", "index-old.html", "old/about.htm", "src/main.tsx", ".env"])
      expect(blocked(p), p).toBe(true);
    for (const p of ["admin/lib.php", "admin/private/config.php", "uploads/shell.php", "x.php5", "a.phtml", "b.phar", "content/x.PHP", "admin/private/ratelimit.json"])
      expect(blocked(p), p).toBe(true);
    for (const p of ["admin/index.php", "admin/", "admin/admin.css", "content/site.json", "uploads/0123456789abcdef-640.webp"])
      expect(blocked(p), p).toBe(false);
    for (const p of ["", "index.html", "assets/index-X1.js", "assets/index-X1.css", "gallery/a-640.webp", "images/a.jpg", ".well-known/security.txt", "robots.txt", "sitemap.xml", "favicon.svg"])
      expect(blocked(p), p).toBe(false);
  });
  it("only allows read methods, except form posts to the admin panel", () => {
    expect(h).toMatch(/GET\|HEAD\|OPTIONS/);
    expect(h).toContain("RewriteCond %{REQUEST_URI} !^/admin/(index\\.php)?$");
    expect(h).toMatch(/DirectoryIndex index\.html index\.php/);
  });
  it("emits every security header", () => {
    for (const k of Object.keys(securityHeaders)) expect(h).toContain(`Header always set ${k}`);
  });
});
