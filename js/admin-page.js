import { requireElement } from "./dom.js";
import { createMockService, readMockOptions } from "./mock-service.js";
import { loadAdmin } from "./admin-loader.js";
const service = createMockService(readMockOptions(location.search));
void loadAdmin(service, requireElement(document, "#admin-form", HTMLFormElement));
//# sourceMappingURL=admin-page.js.map