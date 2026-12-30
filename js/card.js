import { fillBreed, requireElement } from "./dom.js";
import { buildDetailsUrl } from "./format.js";
export function createCard(item, template, priority) {
    const entry = template.content.firstElementChild.cloneNode(true);
    const find = selector => requireElement(entry, selector);
    const card = find("article");
    card.id = item.id;
    Object.assign(card.dataset, {
        id: item.id,
        category: item.category,
        weight: item.weight,
        hypoallergenic: item.hypoallergenic,
        available: item.available,
    });
    card.classList.toggle("breed-card--unavailable", !item.available);
    fillBreed(card, item, priority);
    find("h3").textContent = item.title;
    find(".breed-card__allergy").textContent = `Гіпоалергенна: ${item.hypoallergenic ? "так" : "ні"}`;
    const description = find(".breed-description");
    description.textContent = item.description;
    const toggle = entry.querySelector('[data-action="toggle-description"]');
    if (!toggle)
        return entry;
    description.id = `description-${item.id}`;
    toggle.setAttribute("aria-controls", description.id);
    const link = find("a");
    link.href = buildDetailsUrl(item.id, template.baseURI);
    link.setAttribute("aria-label", `Детальніше про породу — ${item.title}`);
    return entry;
}
//# sourceMappingURL=card.js.map