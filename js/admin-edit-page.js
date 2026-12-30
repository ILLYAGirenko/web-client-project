import { requireElement } from "./dom.js";
import { lookupItem } from "./collection.js";
import { breeds } from "./data.js";
import { fillForm, setupAdmin } from "./form-data.js";
const id = new URLSearchParams(location.search).get("id");
const result = lookupItem(breeds, id);
const item = result.status === "found" ? result.item : undefined;
const form = requireElement(document, "#admin-edit-form", HTMLFormElement);
const heading = item ? `Редагування породи «${item.title}»` : "Позицію не знайдено";
document.title = `${heading} — ЛапаДовідник`;
requireElement(document, "h1", HTMLHeadingElement).textContent = heading;
requireElement(document, '.breadcrumbs [aria-current="page"]', HTMLElement).textContent = heading;
if (item) {
    requireElement(document, "#current-image", HTMLAnchorElement).href = `./images/breeds/${item.code}-800.jpg`;
    fillForm(form, item);
    setupAdmin(form, breeds, item);
}
else {
    form.remove();
    requireElement(document, "#edit-note", HTMLElement).remove();
}
//# sourceMappingURL=admin-edit-page.js.map