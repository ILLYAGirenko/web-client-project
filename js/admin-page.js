import { requireElement } from "./dom.js";
import { breeds } from "./data.js";
import { setupAdmin } from "./form-data.js";
setupAdmin(requireElement(document, "#admin-form", HTMLFormElement), breeds);
//# sourceMappingURL=admin-page.js.map