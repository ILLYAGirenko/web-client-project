import type { Breed } from "./types/breed.js";
import { createCard } from "./card.js";
import { requireElement } from "./dom.js";
import { createHighlightedText } from "./highlight.js";

interface CatalogOptions {
  query: string;
  favoriteIds: ReadonlySet<string>;
}

export function renderCatalog(
  items: readonly Breed[], list: HTMLUListElement, template: HTMLTemplateElement,
  { query, favoriteIds }: CatalogOptions,
): void {
  const cards = items.map((item, index) => {
    const entry = createCard(item, template, index === 0);
    if (query.trim()) {
      requireElement(entry, "h3", HTMLHeadingElement).replaceChildren(createHighlightedText(item.title, query));
    }
    if (favoriteIds.has(item.id)) {
      requireElement(entry, '[data-action="favorite"]', HTMLButtonElement).setAttribute("aria-pressed", "true");
    }
    return entry;
  });
  list.replaceChildren(...cards);
}
