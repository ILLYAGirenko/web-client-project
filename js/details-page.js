import { showNotice } from "./notice.js";
import { requireElement } from "./dom.js";
import { createService } from "./create-service.js";
import { showDetails } from "./details-view.js";
showNotice(requireElement(document, "#notice", HTMLElement));
const service = createService();
const id = new URLSearchParams(location.search).get("id");
const retry = requireElement(document, "#details-error button", HTMLButtonElement);
retry.addEventListener("click", () => void showDetails(service, id));
void showDetails(service, id);
//# sourceMappingURL=details-page.js.map