import { pluralize } from "./format.js";
import { requireElement } from "./dom.js";

export function handleAction(event, counter) {
  const list = event.currentTarget;
  const button = event.target.closest("button[data-action]");
  if (!button || !list.contains(button)) return;

  if (button.dataset.action === "favorite") {
    const selected = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!selected));
    const count = list.querySelectorAll('[aria-pressed="true"]').length;
    counter.textContent = `У вибраному ${pluralize(count)}`;
  } else if (button.dataset.action === "toggle-description") {
    const description = requireElement(button.parentElement, ".breed-description");
    description.hidden = !description.hidden;
    button.setAttribute("aria-expanded", String(!description.hidden));
    button.textContent = description.hidden ? "Показати опис" : "Сховати опис";
  }
}
