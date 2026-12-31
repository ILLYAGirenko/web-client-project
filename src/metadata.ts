import { requireElement } from "./dom.js";
import type { Breed } from "./types/breed.js";

export function updateDetailsMetadata(doc: Document, item: Breed): void {
  const canonical = requireElement(doc, 'link[rel="canonical"]', HTMLLinkElement);
  const url = new URL(canonical.href);
  url.searchParams.set("id", item.id);
  canonical.href = url.href;
  const title = item.title + " — ЛапаДовідник";
  requireElement(doc, "title", HTMLTitleElement).textContent = title;
  requireElement(doc, 'meta[name="description"]', HTMLMetaElement).content = item.description;
  for (const [name, value] of Object.entries({ title, description: item.description, url: url.href })) {
    requireElement(doc, 'meta[property="og:' + name + '"]', HTMLMetaElement).content = value;
  }
}
