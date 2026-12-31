import { buildImagePath, imageProfile, setBreedImage } from "./images.js";
import { categoryLabel, formatDate, formatWeight } from "./format.js";
export function requireElement(root, selector, expected) {
    const element = root.querySelector(selector);
    if (!element)
        throw new Error(`Елемент не знайдено — ${selector}`);
    if (!(element instanceof expected)) {
        throw new Error(`Очікується ${expected.name} для ${selector}, отримано ${element.constructor.name}`);
    }
    return element;
}
export function photoUrl(code) {
    const profile = imageProfile(code);
    return profile ? buildImagePath(code, profile.card[3]) : null;
}
export function fillBreed(root, item, priority = false) {
    const find = (selector) => requireElement(root, selector, HTMLElement);
    const image = requireElement(root, "img", HTMLImageElement);
    image.alt = item.imageAlt;
    image.title = item.title;
    if (item.previewImage === null || (item.previewImage === undefined && imageProfile(item.code) === undefined)) {
        const placeholder = image.ownerDocument.createElement("p");
        placeholder.textContent = "Фото не додано";
        (image.closest("picture") ?? image).replaceWith(placeholder);
    }
    else if (item.previewImage) {
        image.src = item.previewImage;
    }
    else {
        setBreedImage(image, item.code, priority);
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
//# sourceMappingURL=dom.js.map