import { createCard } from "./card.js";
import { requireElement } from "./dom.js";

export function createEmptyState(doc) {
  const message = doc.createElement("li");
  message.className = "breed-list__empty";
  message.textContent = "У каталозі поки немає порід.";
  return message;
}

export function renderCatalog(items, list, template, { favoriteIds }) {
  const cards = items.map((item, index) => {
    const entry = createCard(item, template, index === 0);
    if (favoriteIds.has(item.id)) {
      requireElement(entry, '[data-action="favorite"]').setAttribute("aria-pressed", "true");
    }
    return entry;
  });
  if (cards.length) list.replaceChildren(...cards);
  else list.replaceChildren(createEmptyState(list.ownerDocument));
  return cards.length;
}
