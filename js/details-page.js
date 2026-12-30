import { lookupItem } from "./collection.js";
import { setupFeedback } from "./feedback.js";
import { breeds } from "./data.js";
import { requireElement } from "./dom.js";
import { renderDetails } from "./details.js";
const id = new URLSearchParams(location.search).get("id");
const result = lookupItem(breeds, id);
const item = result.status === "found" ? result.item : undefined;
const template = requireElement(document, "#details-template", HTMLTemplateElement);
const heading = requireElement(document, "h1", HTMLHeadingElement);
const crumb = requireElement(document, '.breadcrumbs [aria-current="page"]', HTMLElement);
renderDetails(result, template, heading, crumb);
if (item) {
    setupFeedback(requireElement(document, "#review-form", HTMLFormElement), item.id);
    requireElement(document, "#back-to-card", HTMLAnchorElement).href = `./index.html#${item.id}`;
}
else {
    requireElement(document, "#review", HTMLElement).remove();
    requireElement(document, "#back-to-card", HTMLAnchorElement).remove();
}
//# sourceMappingURL=details-page.js.map