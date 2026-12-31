import { preloadDetailsImage } from "./images.js";
import { pageUrl } from "./notice.js";
import { readCatalogQuery, writeCatalogQuery } from "./catalog-query.js";
import { renderDetails, renderRelated } from "./details.js";
import { requireElement } from "./dom.js";
import { setupFeedback } from "./feedback.js";
import { describeError } from "./load-state.js";
import { NotFoundError } from "./errors.js";
import { loadDetails } from "./details-loader.js";
export function renderDetailsState(state) {
    const status = requireElement(document, "#details-status", HTMLElement);
    const error = requireElement(document, "#details-error", HTMLElement);
    const template = requireElement(document, "#details-template", HTMLTemplateElement);
    const heading = requireElement(document, "h1", HTMLHeadingElement);
    const crumb = requireElement(document, '.breadcrumbs [aria-current="page"]', HTMLElement);
    error.hidden = state.status !== "error";
    status.hidden = state.status !== "loading";
    switch (state.status) {
        case "loading":
            status.textContent = "Завантаження…";
            return;
        case "not-found":
            renderDetails(state, template, heading, crumb);
            return;
        case "error":
            requireElement(error, "p", HTMLElement).textContent = state.message;
            requireElement(error, "button", HTMLButtonElement).hidden = state.canRetry === false;
            return;
        case "success": {
            const { item } = state.data;
            renderDetails({ status: "found", item }, template, heading, crumb);
            renderRelated(state.data);
            setupFeedback(requireElement(document, "#review-form", HTMLFormElement), item.id);
            requireElement(document, "#review", HTMLElement).hidden = false;
            const back = requireElement(document, "#back-to-card", HTMLAnchorElement);
            const target = pageUrl("./index.html");
            const query = writeCatalogQuery(readCatalogQuery(new URLSearchParams(location.search)));
            if (query) {
                for (const [key, value] of new URLSearchParams(query))
                    target.searchParams.set(key, value);
            }
            else
                target.searchParams.set("q", item.title);
            target.hash = item.id;
            back.href = target.href;
            back.hidden = false;
            if (location.hash)
                document.getElementById(location.hash.slice(1))?.scrollIntoView();
            return;
        }
        default:
            state;
    }
}
export async function showDetails(service, id) {
    renderDetailsState({ status: "loading" });
    let data;
    try {
        if (id === null || id === "")
            throw new NotFoundError("");
        data = await loadDetails(service, id, item => preloadDetailsImage(item.code));
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            renderDetailsState({ status: "not-found", id });
        }
        else {
            console.error(error);
            renderDetailsState({ status: "error", ...describeError(error) });
        }
        return;
    }
    renderDetailsState({ status: "success", data });
}
//# sourceMappingURL=details-view.js.map