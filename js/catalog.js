import { createCard } from "./card.js";

export function createEmptyState(doc) {
  const message = doc.createElement("li");
  message.className = "breed-list__empty";
  message.textContent = "У каталозі поки немає порід.";
  return message;
}

export function renderCatalog(items, list, template) {
  const cards = items.map((item, index) => createCard(item, template, index === 0));
  if (cards.length) list.replaceChildren(...cards);
  else list.replaceChildren(createEmptyState(list.ownerDocument));
  return cards.length;
}
