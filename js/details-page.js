import { requireElement } from "./dom.js";
import { createMockService, readMockOptions } from "./mock-service.js";
import { showDetails } from "./details-view.js";
const service = createMockService(readMockOptions(location.search));
const id = new URLSearchParams(location.search).get("id");
const retry = requireElement(document, "#details-error button", HTMLButtonElement);
retry.addEventListener("click", () => void showDetails(service, id));
void showDetails(service, id);
//# sourceMappingURL=details-page.js.map