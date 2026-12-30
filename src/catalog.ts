import type { Breed } from "./types/breed.js";
import { createCard } from "./card.js";
import { requireElement } from "./dom.js";
import { createHighlightedText } from "./highlight.js";

export function createEmptyState(doc: Document, query: string, category: string, hasData: boolean) {
  const message = doc.createElement("li");
  message.className = "breed-list__empty";
  if (!hasData) {
    message.textContent = "У каталозі поки немає порід.";
    return message;
  }

  const text = doc.createElement("p");
  const search = query.trim() ? `«${query.trim()}»` : "без обмежень";
  text.textContent = `Порід не знайдено. Запит — ${search}. Розмірна група — ${category}.`;
  const reset = doc.createElement("button");
  reset.type = "reset";
  reset.setAttribute("form", "catalog-filters");
  reset.textContent = "Скинути фільтри";
  message.append(text, reset);
  return message;
}

interface CatalogOptions {
  query: string;
  category: string;
  hasData: boolean;
  favoriteIds: ReadonlySet<string>;
}

export function renderCatalog(
  items: readonly Breed[], list: HTMLUListElement, template: HTMLTemplateElement,
  { query, category, hasData, favoriteIds }: CatalogOptions,
): number {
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
  if (cards.length) list.replaceChildren(...cards);
  else list.replaceChildren(createEmptyState(list.ownerDocument, query, category, hasData));
  return cards.length;
}
