import { normalize } from "./collection.js";
import type { Breed, NewBreed } from "./types/breed.js";
import type { ValidationContext, Validator } from "./types/validation.js";

function titleKey(value: string): string {
  return normalize(value).replace(/\s+/g, " ");
}

function minText(value: string, { minLength = 0 }: ValidationContext): string {
  return value.trim().length < minLength
    ? `Після видалення крайніх пробілів потрібно щонайменше ${minLength} символів.`
    : "";
}

function uniqueTitle(value: string, { items = [], id }: ValidationContext): string {
  const key = titleKey(value);
  const duplicate = items.some((item: Breed) => item.id !== id && titleKey(item.title) === key);
  return duplicate ? "Порода з такою назвою вже є в каталозі." : "";
}

function addedAt(value: string, { today }: ValidationContext): string {
  return value > today ? "Дата додавання не може бути в майбутньому." : "";
}

function lifeMax(value: string, { lifeMin }: ValidationContext): string {
  return value && Number(value) < Number(lifeMin)
    ? "Максимальна тривалість життя має бути не меншою за мінімальну." : "";
}

export const RULES = {
  title: [minText, uniqueTitle],
  addedAt: [addedAt],
  lifeMax: [lifeMax],
  description: [minText],
} satisfies Partial<Record<keyof NewBreed, readonly Validator[]>>;

function imageType(_value: string, { file }: ValidationContext): string {
  return file && file.type !== "image/jpeg" && file.type !== "image/webp"
    ? "Оберіть фото у форматі JPEG або WebP." : "";
}

function visitorName(value: string): string {
  return value.trim() ? "" : "Введіть ім’я без самих лише пробілів.";
}

function contactDate(value: string, { today }: ValidationContext): string {
  return value && value <= today ? "Оберіть дату не раніше завтрашнього дня." : "";
}

const fieldRules = new Map<string, readonly Validator[]>(Object.entries({
  ...RULES,
  image: [imageType],
  visitorName: [visitorName],
  comment: [minText],
  contactDate: [contactDate],
}));

export function getRules(name: string): readonly Validator[] {
  return fieldRules.get(name) ?? [];
}

export function validateValue(name: string, value: string, context: ValidationContext): string {
  for (const rule of getRules(name)) {
    const message = rule(value, context);
    if (message) return message;
  }
  return "";
}
