import { pluralize } from "./format.js";
import { requireElement } from "./dom.js";
export const CARD_ACTIONS = ["favorite", "toggle-description"];
export function isCardAction(value) {
    return CARD_ACTIONS.some(action => action === value);
}
function runAction(action, button, card, counter, favoriteIds) {
    switch (action) {
        case "favorite": {
            const id = card.dataset.id;
            if (!id)
                return;
            const selected = favoriteIds.has(id);
            button.setAttribute("aria-pressed", String(!selected));
            if (selected)
                favoriteIds.delete(id);
            else
                favoriteIds.add(id);
            counter.textContent = `У вибраному ${pluralize(favoriteIds.size)}`;
            return;
        }
        case "toggle-description": {
            const description = requireElement(card, ".breed-description", HTMLElement);
            description.hidden = !description.hidden;
            button.setAttribute("aria-expanded", String(!description.hidden));
            button.textContent = description.hidden ? "Показати опис" : "Сховати опис";
            return;
        }
    }
    const unknownAction = action;
    throw new Error("Невідома дія " + unknownAction);
}
export function handleCatalogClick(event, list, counter, favoriteIds) {
    if (!(event.target instanceof Element))
        return;
    const button = event.target.closest("button[data-action]");
    if (!(button instanceof HTMLButtonElement) || !list.contains(button))
        return;
    const card = button.closest(".breed-card");
    if (!(card instanceof HTMLElement) || !isCardAction(button.dataset.action))
        return;
    runAction(button.dataset.action, button, card, counter, favoriteIds);
}
//# sourceMappingURL=actions.js.map