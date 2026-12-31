import { createMockService, readMockOptions } from "./mock-service.js";
import { showDetails } from "./details.js";
const service = createMockService(readMockOptions(location.search));
void showDetails(service, new URLSearchParams(location.search).get("id"));
//# sourceMappingURL=details-page.js.map