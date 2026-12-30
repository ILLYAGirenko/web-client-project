import { breeds } from "./data.js";
import { requireElement } from "./dom.js";
import { renderDetails } from "./details.js";

const id = new URLSearchParams(location.search).get("id");
const item = breeds.find(breed => breed.id === id);
const template = requireElement(document, "#details-template");
const heading = requireElement(document, "h1");
const crumb = requireElement(document, '.breadcrumbs [aria-current="page"]');
renderDetails(item, template, heading, crumb);
