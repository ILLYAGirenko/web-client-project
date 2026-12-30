import { bindValidation } from "./form-validation.js";
export function setupFeedback(form, id) {
    form.elements.namedItem("id").value = id;
    const status = document.querySelector("#review-status");
    bindValidation(form, {}, () => {
        form.reset();
        status.textContent = "Дякуємо! Відгук успішно перевірено. У навчальному режимі дані не зберігаються.";
    }, () => { status.textContent = ""; });
}
//# sourceMappingURL=feedback.js.map