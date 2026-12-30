import { breeds } from "./data.js";
import { setupAdmin } from "./form-data.js";

setupAdmin(document.querySelector("#admin-form"), breeds);
