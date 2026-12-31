import { describeError } from "./load-state.js";
import { NotFoundError } from "./errors.js";
import { photoUrl, requireElement } from "./dom.js";
import { categoryLabel } from "./format.js";
import { setupAdmin } from "./form-data.js";
import { fillForm, setPending } from "./form-state.js";
import { diffItem, isEmptyPatch } from "./breed-diff.js";
import { pageUrl } from "./notice.js";
function renderTable(items) {
    const body = requireElement(document, ".catalog-table tbody", HTMLTableSectionElement);
    body.replaceChildren();
    for (const item of items) {
        const row = body.insertRow();
        const title = document.createElement("th");
        title.scope = "row";
        title.textContent = item.title;
        row.append(title);
        row.insertCell().textContent = categoryLabel(item.category);
        row.insertCell().textContent = item.weight.toLocaleString("uk-UA");
        row.insertCell().textContent = item.hypoallergenic ? "Так" : "Ні";
        const link = document.createElement("a");
        link.href = pageUrl("./admin-edit.html", item.id).href;
        link.textContent = `Редагувати — ${item.title}`;
        row.insertCell().append(link);
    }
}
function bindDelete(form, item, remove) {
    const dialog = requireElement(document, "#delete-dialog", HTMLDialogElement);
    requireElement(dialog, "p", HTMLElement).textContent = `Породу «${item.title}» буде вилучено з каталогу.`;
    requireElement(form, "#delete-breed", HTMLButtonElement).addEventListener("click", () => dialog.showModal());
    requireElement(dialog, "#cancel-delete", HTMLButtonElement).addEventListener("click", () => dialog.close());
    requireElement(dialog, "#confirm-delete", HTMLButtonElement).addEventListener("click", () => {
        dialog.close();
        remove();
    });
}
function bindActions(service, form, items, original) {
    const status = requireElement(form, "#save-status", HTMLElement);
    async function perform(message, operation) {
        if (form.getAttribute("aria-busy") === "true")
            return;
        setPending(form, true);
        status.classList.remove("load-error");
        status.textContent = message;
        try {
            const target = await operation();
            location.assign(target.href);
        }
        catch (error) {
            status.classList.add("load-error");
            status.textContent = describeError(error).message;
        }
        finally {
            setPending(form, false);
        }
    }
    function save(data) {
        if (original === undefined) {
            void perform("Додавання породи…", async () => {
                const created = await service.createItem(data);
                return pageUrl("./details.html", created.id, "created");
            });
            return;
        }
        const patch = diffItem(original, data);
        if (isEmptyPatch(patch)) {
            status.classList.remove("load-error");
            status.textContent = "Змін немає";
            return;
        }
        void perform("Збереження змін…", async () => {
            const updated = await service.updateItem(original.id, patch);
            return pageUrl("./details.html", updated.id, "updated");
        });
    }
    if (original) {
        bindDelete(form, original, () => void perform("Видалення породи…", async () => {
            await service.deleteItem(original.id);
            return pageUrl("./index.html", undefined, "deleted");
        }));
    }
    setupAdmin(form, items, save, original);
}
function fillEditor(form, item) {
    const heading = `Редагування породи «${item.title}»`;
    requireElement(document, "title", HTMLTitleElement).textContent = `${heading} — ЛапаДовідник`;
    requireElement(document, "h1", HTMLHeadingElement).textContent = heading;
    requireElement(document, '.breadcrumbs [aria-current="page"]', HTMLElement).textContent = heading;
    const link = requireElement(document, "#current-image", HTMLAnchorElement);
    const image = photoUrl(item.code);
    if (image)
        link.href = image;
    else
        link.remove();
    fillForm(form, item);
}
export async function loadAdmin(service, form, id) {
    const status = requireElement(document, "#admin-status", HTMLElement);
    // Після повернення з кешу історії повторно читаємо список для перевірки назви.
    window.addEventListener("pageshow", event => {
        if (event.persisted)
            location.replace(location.href);
    });
    form.inert = true;
    if (id !== undefined)
        form.hidden = true;
    try {
        if (id === null || id === "")
            throw new NotFoundError("");
        const [items, item] = await Promise.all([service.getItems(), id ? service.getItem(id) : undefined]);
        if (item)
            fillEditor(form, item);
        else
            renderTable(items);
        bindActions(service, form, items, item);
        status.remove();
        form.hidden = false;
        form.inert = false;
    }
    catch (error) {
        status.classList.add("load-error");
        status.textContent = error instanceof NotFoundError ? "Позицію не знайдено" : describeError(error).message;
        const link = document.createElement("a");
        link.href = pageUrl("./index.html").href;
        link.textContent = "До каталогу";
        status.after(link);
        form.remove();
    }
}
//# sourceMappingURL=admin-loader.js.map