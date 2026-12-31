import { categoryLabel, formatDate, formatWeight } from "./format.js";
import type { Breed } from "./types/breed.js";

export type CardBreed = Omit<Breed, "stats"> & { previewImage?: string | null };

export function requireElement<T extends Element>(
  root: ParentNode, selector: string, expected: new () => T,
): T {
  const element = root.querySelector(selector);
  if (!element) throw new Error(`Елемент не знайдено — ${selector}`);
  if (!(element instanceof expected)) {
    throw new Error(`Очікується ${expected.name} для ${selector}, отримано ${element.constructor.name}`);
  }
  return element;
}

const photoCodes = new Set([
  "beagle", "bichon-frise", "british-shorthair", "egyptian-mau",
  "giant-schnauzer", "golden-retriever", "greyhound", "irish-setter",
  "maine-coon", "medium-poodle", "norwegian-forest-cat", "pug",
  "siamese-cat", "siberian-husky",
]);

export function photoUrl(code: string): string | null {
  return photoCodes.has(code) ? `./images/breeds/${code}-800.jpg` : null;
}

export function fillBreed(root: ParentNode, item: CardBreed, priority: boolean) {
  const find = (selector: string) => requireElement(root, selector, HTMLElement);
  const image = requireElement(root, "img", HTMLImageElement);
  const path = `./images/breeds/${item.code}`;
  image.alt = item.imageAlt;
  image.title = item.title;
  if (priority) image.fetchPriority = "high";
  else image.loading = "lazy";
  if (item.previewImage === null || (item.previewImage === undefined && photoUrl(item.code) === null)) {
    const placeholder = image.ownerDocument.createElement("p");
    placeholder.textContent = "Фото не додано";
    (image.closest("picture") ?? image).replaceWith(placeholder);
  } else if (item.previewImage) {
    image.src = item.previewImage;
  } else {
    image.srcset = `${path}-480.jpg 480w, ${path}-800.jpg 800w`;
    image.src = `${path}-800.jpg`;
  }

  find(".species").textContent = item.species === "dog" ? "Собака" : "Кішка";
  find(".size").textContent = categoryLabel(item.category);
  find(".life").textContent = `${item.lifeMin}–${item.lifeMax} років`;
  const weight = requireElement(root, "data", HTMLDataElement);
  weight.value = String(item.weight);
  weight.textContent = formatWeight(item.weight);
  const date = requireElement(root, "time", HTMLTimeElement);
  date.dateTime = item.addedAt;
  date.textContent = formatDate(item.addedAt);
}
