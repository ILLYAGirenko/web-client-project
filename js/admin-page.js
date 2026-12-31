import { requireElement } from "./dom.js";
import { createMockService } from "./mock-service.js";
import { loadAdmin } from "./admin-loader.js";
const service = createMockService();
void loadAdmin(service, requireElement(document, "#admin-form", HTMLFormElement));
//# sourceMappingURL=admin-page.js.map