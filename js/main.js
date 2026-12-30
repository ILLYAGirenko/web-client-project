import { breeds } from "./data.js";
import { requireElement } from "./dom.js";
import { renderCatalog } from "./catalog.js";
import { handleAction } from "./actions.js";
import { renderStats } from "./stats.js";

const list = requireElement(document, "#breed-list");
const template = requireElement(document, "#breed-template");
const favorites = requireElement(document, "#favorites");
const count = requireElement(document, "#catalog-count");

count.value = renderCatalog(breeds, list, template);
count.textContent = count.value;
renderStats(requireElement(document, "#catalog-stats"), breeds);
list.addEventListener("click", event => handleAction(event, favorites));
