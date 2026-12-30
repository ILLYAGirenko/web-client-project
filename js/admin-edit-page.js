import { breeds } from "./data.js";
import { fillForm, setupAdmin } from "./form-data.js";
const id = new URLSearchParams(location.search).get("id");
const item = breeds.find(breed => breed.id === id);
const form = document.querySelector("#admin-edit-form");
const heading = item ? `Редагування породи «${item.title}»` : "Позицію не знайдено";
document.title = `${heading} — ЛапаДовідник`;
document.querySelector("h1").textContent = heading;
document.querySelector('.breadcrumbs [aria-current="page"]').textContent = heading;
if (item) {
    document.querySelector("#current-image").href = `./images/breeds/${item.code}-800.jpg`;
    fillForm(form, item);
    setupAdmin(form, breeds, item);
}
else {
    form.remove();
    document.querySelector("#edit-note").remove();
}
//# sourceMappingURL=admin-edit-page.js.map