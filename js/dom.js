import { formatDate, formatWeight } from "./format.js";
export function requireElement(root, selector) {
    const element = root.querySelector(selector);
    if (!element)
        throw new Error(`Елемент не знайдено — ${selector}`);
    return element;
}
const sizes = { small: "Мала", medium: "Середня", large: "Велика" };
export function fillBreed(root, item, priority) {
    const find = selector => requireElement(root, selector);
    const image = find("img");
    const path = `./images/breeds/${item.code}`;
    image.alt = item.imageAlt;
    image.title = item.title;
    if (priority)
        image.fetchPriority = "high";
    else
        image.loading = "lazy";
    if (item.previewImage === null) {
        const placeholder = image.ownerDocument.createElement("p");
        placeholder.textContent = "Фото не додано";
        image.replaceWith(placeholder);
    }
    else if (item.previewImage) {
        image.src = item.previewImage;
    }
    else {
        image.srcset = `${path}-480.jpg 480w, ${path}-800.jpg 800w`;
        image.src = `${path}-800.jpg`;
    }
    find(".species").textContent = item.species === "dog" ? "Собака" : "Кішка";
    find(".size").textContent = sizes[item.category];
    find(".life").textContent = `${item.lifeMin}–${item.lifeMax} років`;
    const weight = find("data");
    weight.value = item.weight;
    weight.textContent = formatWeight(item.weight);
    const date = find("time");
    date.dateTime = item.addedAt;
    date.textContent = formatDate(item.addedAt);
}
//# sourceMappingURL=dom.js.map