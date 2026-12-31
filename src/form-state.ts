import type { Breed } from "./types/breed.js";
import { getFields } from "./form-fields.js";

export function setPending(form: HTMLFormElement, pending: boolean): void {
  form.setAttribute("aria-busy", String(pending));
  for (const fieldset of form.querySelectorAll("fieldset")) fieldset.disabled = pending;
  for (const button of form.querySelectorAll("button")) button.disabled = pending;
}

export function fillForm(form: HTMLFormElement, item: Breed): void {
  const values = new Map<string, unknown>(Object.entries(item));
  for (const field of getFields(form)) {
    const value = values.get(field.name);
    if (field.type === "file" || value === undefined) continue;
    if (field instanceof HTMLInputElement && field.type === "checkbox") {
      field.defaultChecked = value === true;
    } else if (field instanceof HTMLSelectElement) {
      for (const option of field.options) option.defaultSelected = option.value === value;
    } else field.defaultValue = String(value);
  }
  form.reset();
}
