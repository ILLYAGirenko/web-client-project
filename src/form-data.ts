import { createCard } from "./card.js";
import { requireElement } from "./dom.js";
import { getFields } from "./form-fields.js";
import { bindValidation, showFieldError } from "./form-validation.js";
import { parseOptionalNumber, readText } from "./form-values.js";
import { isCategory, isSpecies } from "./guards.js";
import type { Breed } from "./types/breed.js";

type AdminItem = Omit<Breed, "id" | "stats" | "available" | "imageAlt"> & {
  id?: string;
  image: File | null;
};

export type ParseResult =
  | { ok: true; item: AdminItem }
  | { ok: false; field: keyof AdminItem; message: string };

export function formDataToItem(data: FormData): ParseResult {
  const text = (name: keyof AdminItem) => readText(data, name).trim();
  const species = text("species");
  const category = text("category");
  if (!isSpecies(species)) return { ok: false, field: "species", message: "Оберіть вид зі списку." };
  if (!isCategory(category) || category === "unassigned") {
    return { ok: false, field: "category", message: "Оберіть розмірну групу зі списку." };
  }
  const weight = parseOptionalNumber(text("weight"));
  const lifeMin = parseOptionalNumber(text("lifeMin"));
  const lifeMax = parseOptionalNumber(text("lifeMax"));
  if (weight === null) return { ok: false, field: "weight", message: "Введіть вагу числом." };
  if (lifeMin === null) return { ok: false, field: "lifeMin", message: "Введіть мінімальну кількість років числом." };
  if (lifeMax === null) return { ok: false, field: "lifeMax", message: "Введіть максимальну кількість років числом." };
  const image = data.get("image");
  return {
    ok: true,
    item: {
      ...(data.has("id") && { id: text("id") }),
      title: text("title").replace(/\s+/g, " "),
      code: text("code"),
      species, category, weight, lifeMin, lifeMax,
      addedAt: text("addedAt"),
      description: text("description"),
      hypoallergenic: readText(data, "hypoallergenic") === "true",
      image: image instanceof File && image.name ? image : null,
    },
  };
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

export function setupAdmin(form: HTMLFormElement, items: readonly Breed[], original?: Breed): void {
  const doc = form.ownerDocument;
  const preview = requireElement(doc, "#preview", HTMLElement);
  const list = requireElement(preview, "ul", HTMLUListElement);
  const json = requireElement(preview, "pre", HTMLPreElement);
  const template = requireElement(doc, "#breed-template", HTMLTemplateElement);
  let imageUrl: string | null = null;

  function clearPreview() {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = null;
    preview.hidden = true;
    list.replaceChildren();
    json.textContent = "";
  }

  function showPreview() {
    const result = formDataToItem(new FormData(form));
    if (!result.ok) {
      const field = getFields(form).find(input => input.name === result.field);
      if (!field) throw new Error("Поле не знайдено — " + result.field);
      field.setCustomValidity(result.message);
      showFieldError(field, result.message);
      field.focus();
      return;
    }
    const { item } = result;
    imageUrl = item.image ? URL.createObjectURL(item.image) : null;
    const card = createCard({
      ...item,
      id: item.id ?? "preview-breed",
      available: true,
      imageAlt: item.title,
      previewImage: imageUrl ?? (original ? `./images/breeds/${original.code}-800.jpg` : null),
    }, template, true);
    list.replaceChildren(card);
    json.textContent = JSON.stringify({ ...item, image: item.image?.name ?? null }, null, 2);
    preview.hidden = false;
    preview.focus();
  }

  bindValidation(form, { items, id: original?.id }, showPreview, clearPreview);
}
