import { normalize } from "./collection.js";
function titleKey(value) {
    return normalize(value).replace(/\s+/g, " ");
}
function minText(value, { minLength = 0 }) {
    return value.trim().length < minLength
        ? `Після видалення крайніх пробілів потрібно щонайменше ${minLength} символів.`
        : "";
}
function uniqueTitle(value, { items = [], id }) {
    const key = titleKey(value);
    const duplicate = items.some((item) => item.id !== id && titleKey(item.title) === key);
    return duplicate ? "Порода з такою назвою вже є в каталозі." : "";
}
function addedAt(value, { today }) {
    return value > today ? "Дата додавання не може бути в майбутньому." : "";
}
function lifeMax(value, { lifeMin }) {
    return value && Number(value) < Number(lifeMin)
        ? "Максимальна тривалість життя має бути не меншою за мінімальну." : "";
}
export const RULES = {
    title: [minText, uniqueTitle],
    addedAt: [addedAt],
    lifeMax: [lifeMax],
    description: [minText],
};
function imageType(_value, { file }) {
    return file && file.type !== "image/jpeg" && file.type !== "image/webp"
        ? "Оберіть фото у форматі JPEG або WebP." : "";
}
function visitorName(value) {
    return value.trim() ? "" : "Введіть ім’я без самих лише пробілів.";
}
function contactDate(value, { today }) {
    return value && value <= today ? "Оберіть дату не раніше завтрашнього дня." : "";
}
const fieldRules = new Map(Object.entries({
    ...RULES,
    image: [imageType],
    visitorName: [visitorName],
    comment: [minText],
    contactDate: [contactDate],
}));
export function getRules(name) {
    return fieldRules.get(name) ?? [];
}
export function validateValue(name, value, context) {
    for (const rule of getRules(name)) {
        const message = rule(value, context);
        if (message)
            return message;
    }
    return "";
}
//# sourceMappingURL=validators.js.map