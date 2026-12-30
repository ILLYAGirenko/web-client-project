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

export function fillBreed(root: ParentNode, item: CardBreed, priority: boolean) {
  const find = (selector: string) => requireElement(root, selector, HTMLElement);
  const image = requireElement(root, "img", HTMLImageElement);
  const path = `./images/breeds/${item.code}`;
  image.alt = item.imageAlt;
  image.title = item.title;
  if (priority) image.fetchPriority = "high";
  else image.loading = "lazy";
  if (item.previewImage === null) {
    const placeholder = image.ownerDocument.createElement("p");
    placeholder.textContent = "Фото не додано";
    image.replaceWith(placeholder);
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
