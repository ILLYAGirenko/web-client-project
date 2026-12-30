import type { SizeGroup } from "./types/breed.js";

const dates = new Intl.DateTimeFormat("uk-UA", { dateStyle: "long", timeZone: "UTC" });
const numbers = new Intl.NumberFormat("uk-UA");
const rules = new Intl.PluralRules("uk-UA");
const forms: Record<Intl.LDMLPluralRule, string> = {
  zero: "порід", two: "породи", one: "порода", few: "породи", many: "порід", other: "породи",
};

export function pluralize(count: number): string {
  return `${numbers.format(count)} ${forms[rules.select(count)]}`;
}

export function formatDate(date: string): string {
  return dates.format(new Date(date));
}

export function formatWeight(weight: number): string {
  return `${numbers.format(weight)} кг`;
}

export function buildDetailsUrl(id: string, base: string): string {
  const url = new URL("./details.html", base);
  url.searchParams.set("id", id);
  return url.href;
}

export function categoryLabel(category: SizeGroup): string {
  switch (category) {
    case "small": return "Мала";
    case "medium": return "Середня";
    case "large": return "Велика";
    case "unassigned": return "Без визначеної групи";
  }
  const unknownGroup: never = category;
  throw new Error("Невідома група " + unknownGroup);
}
