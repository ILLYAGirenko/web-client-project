import { validateValue } from "./validators.js";
import { validityMessage } from "./messages.js";
function group(field) {
    return field.type === "radio" ? field.form.elements.namedItem(field.name) : [field];
}
function errorBox(field) {
    return field.form.querySelector(`#${field.name}-error`);
}
export function showFieldError(field, message) {
    errorBox(field).textContent = message;
    for (const input of group(field))
        input.setAttribute("aria-invalid", "true");
}
export function clearFieldError(field) {
    errorBox(field).textContent = "";
    for (const input of group(field)) {
        input.removeAttribute("aria-invalid");
        input.setCustomValidity("");
    }
}
export function validateField(field, context) {
    field.setCustomValidity("");
    const message = validityMessage(field) || validateValue(field.name, field.value, {
        ...context,
        minLength: field.minLength,
        lifeMin: field.form.elements.namedItem("lifeMin")?.value,
        file: field.files?.[0],
    });
    field.setCustomValidity(message);
    if (field.checkValidity())
        clearFieldError(field);
    else
        showFieldError(field, message);
    return field.validity.valid;
}
function fields(form) {
    return Array.from(form.elements).filter(field => field.willValidate && field.type !== "submit" && field === group(field)[0]);
}
export function renderErrorSummary(form, summary) {
    const invalid = fields(form).filter(field => field.hasAttribute("aria-invalid"));
    summary.replaceChildren();
    summary.hidden = !invalid.length;
    if (summary.hidden)
        return;
    const title = document.createElement("strong");
    title.textContent = `Кількість помилок — ${invalid.length}. Перевірте поля форми.`;
    const list = document.createElement("ul");
    for (const field of invalid) {
        const link = document.createElement("a");
        link.href = "#" + field.id;
        const label = field.type === "radio" ? "Оцінка" : field.labels[0].textContent;
        link.textContent = `${label} — ${errorBox(field).textContent}`;
        const row = document.createElement("li");
        row.append(link);
        list.append(row);
    }
    summary.append(title, list);
}
export function validateForm(form, summary, context) {
    for (const field of fields(form))
        validateField(field, context);
    renderErrorSummary(form, summary);
    if (!summary.hidden)
        summary.focus();
    return summary.hidden;
}
export function bindValidation(form, context, onSuccess, clearResult) {
    const summary = document.querySelector(".error-summary");
    form.noValidate = true;
    function currentContext() {
        const today = new Date().toLocaleDateString("sv-SE");
        return { ...context, today };
    }
    function check(event) {
        const field = event.target;
        if (!field.name || !field.willValidate)
            return;
        if (event.type !== "focusout")
            clearResult();
        let changed = false;
        function recheck(input) {
            const previous = errorBox(input).textContent;
            validateField(input, currentContext());
            if (previous !== errorBox(input).textContent)
                changed = true;
        }
        const choice = ["radio", "checkbox", "select-one", "file"].includes(field.type);
        if (event.type === "focusout" || (choice && event.type === "change") ||
            field.hasAttribute("aria-invalid")) {
            recheck(field);
        }
        if (field.name === "lifeMin") {
            const maximum = form.elements.namedItem("lifeMax");
            if (maximum.hasAttribute("aria-invalid"))
                recheck(maximum);
        }
        if (changed && !summary.hidden)
            renderErrorSummary(form, summary);
    }
    for (const type of ["input", "change", "focusout"])
        form.addEventListener(type, check);
    form.addEventListener("submit", event => {
        event.preventDefault();
        clearResult();
        if (validateForm(form, summary, currentContext()))
            onSuccess();
    });
    form.addEventListener("reset", () => {
        for (const field of fields(form))
            clearFieldError(field);
        summary.hidden = true;
        summary.replaceChildren();
        clearResult();
    });
}
//# sourceMappingURL=form-validation.js.map