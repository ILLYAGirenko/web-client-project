import { normalize } from "./collection.js";
function titleKey(value) {
    return normalize(value).replace(/\s+/g, " ");
}
function minText(value, { minLength }) {
    return value.trim().length < minLength
        ? `Після видалення крайніх пробілів потрібно щонайменше ${minLength} символів.`
        : "";
}
export const rules = {
    title(value, context) {
        const { items, id } = context;
        const duplicate = items.some(item => item.id !== id && titleKey(item.title) === titleKey(value));
        return minText(value, context) || (duplicate ? "Порода з такою назвою вже є в каталозі." : "");
    },
    addedAt(value, { today }) {
        return value > today ? "Дата додавання не може бути в майбутньому." : "";
    },
    lifeMax(value, { lifeMin }) {
        return value && Number(value) < Number(lifeMin)
            ? "Максимальна тривалість життя має бути не меншою за мінімальну." : "";
    },
    image(value, { file }) {
        return file && !["image/jpeg", "image/webp"].includes(file.type)
            ? "Оберіть фото у форматі JPEG або WebP." : "";
    },
    description: minText,
    visitorName: value => value.trim() ? "" : "Введіть ім’я без самих лише пробілів.",
    comment: minText,
    contactDate(value, { today }) {
        return value && value <= today ? "Оберіть дату не раніше завтрашнього дня." : "";
    },
};
//# sourceMappingURL=validators.js.map