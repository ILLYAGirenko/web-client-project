import { applyFilters } from "./collection.js";
import { updateUrl } from "./filters.js";
import { pluralize } from "./format.js";
import { renderCatalog } from "./catalog.js";
import { renderStats } from "./stats.js";
import { requireElement } from "./dom.js";
export function createCatalogLoader(service, view) {
    const { list, template, count, form, panel, status, favoriteIds } = view;
    let initialAnchor = location.hash.slice(1);
    async function loadCatalog(state) {
        const query = state.q.trim();
        status.textContent = "Завантаження…";
        status.classList.remove("load-error");
        list.setAttribute("aria-busy", "true");
        list.replaceChildren();
        count.hidden = true;
        panel.hidden = true;
        try {
            updateUrl(state);
            const data = query ? await service.searchItems(query) : await service.getItems();
            const items = applyFilters(data, { ...state, q: "" });
            const category = requireElement(form, "#size-" + (state.category || "all"), HTMLInputElement);
            renderCatalog(items, list, template, {
                query, category: category.labels?.[0]?.textContent ?? "",
                hasData: data.length > 0 || query.length > 0, favoriteIds,
            });
            renderStats(panel, items);
            panel.hidden = false;
            count.value = String(items.length);
            count.textContent = pluralize(items.length);
            count.hidden = false;
            status.textContent = "Знайдено";
            if (initialAnchor.startsWith("breed-")) {
                document.getElementById(initialAnchor)?.scrollIntoView();
                initialAnchor = "";
            }
        }
        catch (error) {
            console.error(error);
            status.classList.add("load-error");
            status.textContent = "Не вдалося завантажити каталог. Спробуйте ще раз.";
        }
        list.removeAttribute("aria-busy");
    }
    return { loadCatalog };
}
//# sourceMappingURL=catalog-loader.js.map