import { requireElement } from "./dom.js";
import { getFields, isFormField, type FormField } from "./form-fields.js";
import type { ValidationContext } from "./types/validation.js";
import { validateValue } from "./validators.js";
import { getNativeMessage } from "./messages.js";

function group(field: FormField): FormField[] {
  if (field.type !== "radio" || !field.form) return [field];
  return getFields(field.form).filter(input => input.type === "radio" && input.name === field.name);
}

function errorBox(field: FormField): HTMLElement {
  if (!field.form) throw new Error("Поле поза формою");
  return requireElement(field.form, `#${field.name}-error`, HTMLElement);
}

export function showFieldError(field: FormField, message: string) {
  errorBox(field).textContent = message;
  for (const input of group(field)) input.setAttribute("aria-invalid", "true");
}

export function clearFieldError(field: FormField) {
  errorBox(field).textContent = "";
  for (const input of group(field)) {
    input.removeAttribute("aria-invalid");
    input.setCustomValidity("");
  }
}

export function validateField(field: FormField, context: ValidationContext) {
  field.setCustomValidity("");
  const minimum = field.form?.elements.namedItem("lifeMin");
  const message = getNativeMessage(field) || validateValue(field.name, field.value, {
    ...context,
    minLength: "minLength" in field ? field.minLength : undefined,
    lifeMin: minimum instanceof HTMLInputElement ? minimum.value : undefined,
    file: field instanceof HTMLInputElement ? field.files?.[0] : undefined,
  });
  field.setCustomValidity(message);
  if (field.checkValidity()) clearFieldError(field);
  else showFieldError(field, message);
  return field.validity.valid;
}

function fields(form: HTMLFormElement) {
  return getFields(form).filter(field =>
    field.willValidate && field.type !== "submit" && field === group(field)[0]
  );
}

export function renderErrorSummary(form: HTMLFormElement, summary: HTMLElement) {
  const invalid = fields(form).filter(field => field.hasAttribute("aria-invalid"));
  summary.replaceChildren();
  summary.hidden = !invalid.length;
  if (summary.hidden) return;
  const title = document.createElement("strong");
  title.textContent = `Кількість помилок — ${invalid.length}. Перевірте поля форми.`;
  const list = document.createElement("ul");
  for (const field of invalid) {
    const link = document.createElement("a");
    link.href = "#" + field.id;
    const label = field.type === "radio" ? "Оцінка" : field.labels?.[0]?.textContent ?? field.name;
    link.textContent = `${label} — ${errorBox(field).textContent}`;
    const row = document.createElement("li");
    row.append(link);
    list.append(row);
  }
  summary.append(title, list);
}

export function validateForm(form: HTMLFormElement, summary: HTMLElement, context: ValidationContext) {
  for (const field of fields(form)) validateField(field, context);
  renderErrorSummary(form, summary);
  if (!summary.hidden) summary.focus();
  return summary.hidden;
}

export function bindValidation(
  form: HTMLFormElement, context: Omit<ValidationContext, "today">,
  onSuccess: (submitter: HTMLElement | null) => void, clearResult: () => void,
) {
  const summary = requireElement(form.ownerDocument, ".error-summary", HTMLElement);
  form.noValidate = true;

  function currentContext() {
    const today = new Date().toLocaleDateString("sv-SE");
    return { ...context, today };
  }

  function check(event: Event) {
    const field = event.target;
    if (!isFormField(field) || !field.name || !field.willValidate) return;
    if (event.type !== "focusout") clearResult();
    let changed = false;
    function recheck(input: FormField) {
      const previous = errorBox(input).textContent;
      validateField(input, currentContext());
      if (previous !== errorBox(input).textContent) changed = true;
    }
    const choice = ["radio", "checkbox", "select-one", "file"].includes(field.type);
    if (event.type === "focusout" || (choice && event.type === "change") ||
        field.hasAttribute("aria-invalid")) {
      recheck(field);
    }
    if (field.name === "lifeMin") {
      const maximum = form.elements.namedItem("lifeMax");
      if (isFormField(maximum) && maximum.hasAttribute("aria-invalid")) recheck(maximum);
    }
    if (changed && !summary.hidden) renderErrorSummary(form, summary);
  }

  for (const type of ["input", "change", "focusout"]) form.addEventListener(type, check);
  form.addEventListener("submit", event => {
    event.preventDefault();
    clearResult();
    if (validateForm(form, summary, currentContext())) onSuccess(event.submitter);
  });
  form.addEventListener("reset", () => {
    for (const field of fields(form)) clearFieldError(field);
    summary.hidden = true;
    summary.replaceChildren();
    clearResult();
  });
}
