import { createMockService } from "./mock-service.js";
import { showDetails } from "./details.js";
const service = createMockService();
void showDetails(service, new URLSearchParams(location.search).get("id"));
//# sourceMappingURL=details-page.js.map