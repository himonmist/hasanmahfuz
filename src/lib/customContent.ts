import { galleryCategories, trainingSectors, type GalleryCategory, type GalleryItem, type Training, type TrainingSector } from "../data/portfolio";

/**
 * Content added through /admin lives in /content/site.json. It is treated as untrusted:
 * every field is type-checked, text is length-capped and images must be admin uploads
 * (/uploads/<16 hex>-<640|1600>.webp), so a tampered file cannot inject links or scripts.
 */
export interface CustomContent {
  trainings: Training[];
  gallery: GalleryItem[];
}

export const CONTENT_URL = "/content/site.json";
const EMPTY: CustomContent = { trainings: [], gallery: [] };
const UPLOAD = /^\/uploads\/[a-f0-9]{16}-(640|1600)\.webp$/;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number): string | null => {
  if (typeof v !== "string") return null;
  // eslint-disable-next-line no-control-regex
  const t = v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
  return t || null;
};
const upload = (v: unknown) => (typeof v === "string" && UPLOAD.test(v) ? v : undefined);
const list = (v: unknown) => (Array.isArray(v) ? v.slice(0, 500) : []);

function training(v: unknown): Training | null {
  if (!isObj(v)) return null;
  const badge = text(v.badge, 80);
  const title = text(v.title, 200);
  const org = text(v.org, 200);
  const when = text(v.when, 60);
  const detail = text(v.detail, 160) ?? "";
  const sector = trainingSectors.includes(v.sector as TrainingSector) ? (v.sector as TrainingSector) : null;
  if (!badge || !title || !org || !when || !sector) return null;
  return { badge, title, org, when, detail, sector, cover: upload(v.cover) };
}

function photo(v: unknown): GalleryItem | null {
  if (!isObj(v)) return null;
  const thumb = upload(v.thumb);
  const full = upload(v.full);
  const caption = text(v.caption, 200);
  const category = galleryCategories.includes(v.category as GalleryCategory) ? (v.category as GalleryCategory) : null;
  if (!thumb || !full || !caption || !category || typeof v.ratio !== "number" || !Number.isFinite(v.ratio)) return null;
  return { src: full, thumb, full, caption, category, ratio: Math.min(4, Math.max(0.25, v.ratio)) };
}

export function parseCustomContent(raw: unknown): CustomContent {
  if (!isObj(raw)) return { trainings: [], gallery: [] };
  return {
    trainings: list(raw.trainings).map(training).filter((t): t is Training => t !== null),
    gallery: list(raw.gallery).map(photo).filter((g): g is GalleryItem => g !== null),
  };
}

type Fetch = (url: string, init: RequestInit) => Promise<Pick<Response, "ok" | "json">>;

export async function loadCustomContent(fetchImpl: Fetch = (u, i) => fetch(u, i)): Promise<CustomContent> {
  try {
    const res = await fetchImpl(CONTENT_URL, { cache: "no-cache", credentials: "omit", headers: { Accept: "application/json" } });
    if (!res.ok) return EMPTY;
    return parseCustomContent(await res.json());
  } catch {
    return EMPTY;
  }
}

/** Newest admin content first, then the built-in programmes and photos. */
export function mergeContent(custom: CustomContent, trainings: Training[], gallery: GalleryItem[]): CustomContent {
  return { trainings: [...custom.trainings, ...trainings], gallery: [...custom.gallery, ...gallery] };
}
