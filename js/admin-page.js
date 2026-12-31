import { requireElement } from "./dom.js";
import { createService } from "./create-service.js";
import { loadAdmin } from "./admin-loader.js";
const service = createService();
void loadAdmin(service, requireElement(document, "#admin-form", HTMLFormElement));
//# sourceMappingURL=admin-page.js.map