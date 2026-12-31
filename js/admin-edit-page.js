import { requireElement } from "./dom.js";
import { createService } from "./create-service.js";
import { loadAdmin } from "./admin-loader.js";
const service = createService();
void loadAdmin(service, requireElement(document, "#admin-edit-form", HTMLFormElement), new URLSearchParams(location.search).get("id"));
//# sourceMappingURL=admin-edit-page.js.map