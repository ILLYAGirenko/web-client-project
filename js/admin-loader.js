import { describeError } from "./load-state.js";
import { lookupItem } from "./collection.js";
import { requireElement } from "./dom.js";
import { fillForm, setupAdmin } from "./form-data.js";
export async function loadAdmin(service, form, id) {
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    status.textContent = "Завантаження…";
    form.before(status);
    form.inert = true;
    try {
        const items = await service.getItems();
        if (id === undefined) {
            setupAdmin(form, items);
        }
        else {
            const result = lookupItem(items, id);
            const heading = result.status === "found" ? `Редагування породи «${result.item.title}»` : "Позицію не знайдено";
            document.title = `${heading} — ЛапаДовідник`;
            requireElement(document, "h1", HTMLHeadingElement).textContent = heading;
            requireElement(document, '.breadcrumbs [aria-current="page"]', HTMLElement).textContent = heading;
            if (result.status === "found") {
                requireElement(document, "#current-image", HTMLAnchorElement).href = `./images/breeds/${result.item.code}-800.jpg`;
                fillForm(form, result.item);
                setupAdmin(form, items, result.item);
            }
            else {
                form.remove();
                requireElement(document, "#edit-note", HTMLElement).remove();
            }
        }
        status.remove();
        form.inert = false;
    }
    catch (error) {
        console.error(error);
        status.classList.add("load-error");
        status.textContent = describeError(error).message;
        form.remove();
    }
}
//# sourceMappingURL=admin-loader.js.map