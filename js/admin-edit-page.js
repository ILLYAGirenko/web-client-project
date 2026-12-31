import { requireElement } from "./dom.js";
import { createMockService } from "./mock-service.js";
import { loadAdmin } from "./admin-loader.js";
const service = createMockService();
void loadAdmin(service, requireElement(document, "#admin-edit-form", HTMLFormElement), new URLSearchParams(location.search).get("id"));
//# sourceMappingURL=admin-edit-page.js.map