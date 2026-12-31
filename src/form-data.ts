import { createCard } from "./card.js";
import { requireElement, photoUrl } from "./dom.js";
import { getFields } from "./form-fields.js";
import { bindValidation, showFieldError } from "./form-validation.js";
import { parseOptionalNumber, readText } from "./form-values.js";
import { isCategory, isSpecies } from "./guards.js";
import type { Breed, NewBreed } from "./types/breed.js";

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
  if (isSpecies(species) === false) return { ok: false, field: "species", message: "Оберіть вид зі списку." };
  if (isCategory(category) === false || category === "unassigned") {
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

export function setupAdmin(
  form: HTMLFormElement, items: readonly Breed[], save: (data: NewBreed) => void, original?: Breed,
): void {
  const doc = form.ownerDocument;
  const status = requireElement(form, "#save-status", HTMLElement);
  const preview = requireElement(doc, "#preview", HTMLElement);
  const list = requireElement(preview, "ul", HTMLUListElement);
  const json = requireElement(preview, "pre", HTMLPreElement);
  const template = requireElement(doc, "#breed-template", HTMLTemplateElement);
  let imageUrl: string | null = null;

  function clearPreview() {
    status.textContent = "";
    status.classList.remove("load-error");
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = null;
    preview.hidden = true;
    list.replaceChildren();
    json.textContent = "";
  }

  function submit(submitter: HTMLElement | null) {
    const result = formDataToItem(new FormData(form));
    if (result.ok === false) {
      const field = getFields(form).find(input => input.name === result.field);
      if (field === undefined) throw new Error("Поле не знайдено — " + result.field);
      field.setCustomValidity(result.message);
      showFieldError(field, result.message);
      field.focus();
      return;
    }
    const { item } = result;
    if (submitter?.id !== "preview-button") {
      const { id, image, ...fields } = item;
      save({
        ...fields,
        available: original?.available ?? true,
        imageAlt: original?.imageAlt ?? item.title,
        stats: original?.stats ?? [],
      });
      return;
    }
    imageUrl = item.image ? URL.createObjectURL(item.image) : null;
    const card = createCard({
      ...item,
      id: item.id ?? "preview-breed",
      available: true,
      imageAlt: item.title,
      previewImage: imageUrl ?? photoUrl(item.code),
    }, template, true);
    list.replaceChildren(card);
    json.textContent = JSON.stringify({ ...item, image: item.image?.name ?? null }, null, 2);
    preview.hidden = false;
    preview.focus();
  }

  bindValidation(form, { items, id: original?.id }, submit, clearPreview);
}
