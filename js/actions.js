import { pluralize } from "./format.js";
import { requireElement } from "./dom.js";
export function handleAction(event, counter, favoriteIds) {
    const list = event.currentTarget;
    const button = event.target.closest("button[data-action]");
    if (!button || !list.contains(button))
        return;
    if (button.dataset.action === "favorite") {
        const selected = button.getAttribute("aria-pressed") === "true";
        button.setAttribute("aria-pressed", String(!selected));
        const id = button.closest(".breed-card").dataset.id;
        if (selected)
            favoriteIds.delete(id);
        else
            favoriteIds.add(id);
        counter.textContent = `У вибраному ${pluralize(favoriteIds.size)}`;
    }
    else if (button.dataset.action === "toggle-description") {
        const description = requireElement(button.parentElement, ".breed-description", HTMLElement);
        description.hidden = !description.hidden;
        button.setAttribute("aria-expanded", String(!description.hidden));
        button.textContent = description.hidden ? "Показати опис" : "Сховати опис";
    }
}
//# sourceMappingURL=actions.js.map