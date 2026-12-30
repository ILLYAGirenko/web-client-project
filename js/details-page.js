import { lookupItem } from "./collection.js";
import { setupFeedback } from "./feedback.js";
import { breeds } from "./data.js";
import { requireElement } from "./dom.js";
import { renderDetails } from "./details.js";
const id = new URLSearchParams(location.search).get("id");
const result = lookupItem(breeds, id);
const item = result.status === "found" ? result.item : undefined;
const template = requireElement(document, "#details-template", HTMLElement);
const heading = requireElement(document, "h1", HTMLElement);
const crumb = requireElement(document, '.breadcrumbs [aria-current="page"]', HTMLElement);
renderDetails(item, template, heading, crumb);
if (item) {
    setupFeedback(document.querySelector("#review-form"), item.id);
    document.querySelector("#back-to-card").href = `./index.html#${item.id}`;
}
else {
    document.querySelector("#review").remove();
    document.querySelector("#back-to-card").remove();
}
//# sourceMappingURL=details-page.js.map