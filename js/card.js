import { fillBreed, requireElement } from "./dom.js";
import { buildDetailsUrl } from "./format.js";
export function createCard(item, template) {
    const content = document.importNode(template.content, true);
    const entry = requireElement(content, "li", HTMLLIElement);
    const find = (selector) => requireElement(entry, selector, HTMLElement);
    const card = find("article");
    card.id = item.id;
    Object.assign(card.dataset, {
        id: item.id,
        category: item.category,
        weight: String(item.weight),
        hypoallergenic: String(item.hypoallergenic),
        available: String(item.available),
    });
    card.classList.toggle("breed-card--unavailable", !item.available);
    fillBreed(card, item);
    const heading = find("h3");
    heading.id = "title-" + item.id;
    heading.textContent = item.title;
    for (const button of card.querySelectorAll("button[data-action]")) {
        button.id = button.getAttribute("data-action") + "-" + item.id;
        button.setAttribute("aria-labelledby", button.id + " " + heading.id);
    }
    find(".breed-card__allergy").textContent = `Гіпоалергенна: ${item.hypoallergenic ? "так" : "ні"}`;
    const description = find(".breed-description");
    description.textContent = item.description;
    const toggle = entry.querySelector('[data-action="toggle-description"]');
    if (toggle instanceof HTMLButtonElement) {
        description.id = `description-${item.id}`;
        toggle.setAttribute("aria-controls", description.id);
    }
    const link = entry.querySelector("a");
    if (link === null)
        return entry;
    link.href = buildDetailsUrl(item.id, template.baseURI);
    link.setAttribute("aria-label", `Детальніше про породу — ${item.title}`);
    return entry;
}
//# sourceMappingURL=card.js.map