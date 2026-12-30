import { requireElement } from "./dom.js";
import { bindValidation } from "./form-validation.js";
export function setupFeedback(form, id) {
    requireElement(form, '[name="id"]', HTMLInputElement).value = id;
    const status = requireElement(form.ownerDocument, "#review-status", HTMLElement);
    bindValidation(form, {}, () => {
        form.reset();
        status.textContent = "Дякуємо! Відгук успішно перевірено. У навчальному режимі дані не зберігаються.";
    }, () => { status.textContent = ""; });
}
//# sourceMappingURL=feedback.js.map