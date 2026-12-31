import type { Page } from "./types/catalog-query.js";
import type { Breed, BreedStat } from "./types/breed.js";
import type { OwnerTip } from "./types/owner-tip.js";
import { isCategory, isSpecies } from "./guards.js";
import { ServiceError } from "./errors.js";

type Guard<T> = (value: unknown) => value is T;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Array.isArray(value) === false;
}

function isStat(value: unknown): value is BreedStat {
  return isRecord(value) && typeof value.metric === "string" &&
    typeof value.male === "string" && typeof value.female === "string";
}

export function isBreed(value: unknown): value is Breed {
  return isRecord(value) && typeof value.id === "string" && typeof value.title === "string" &&
    typeof value.code === "string" && /^[a-z0-9-]+$/.test(value.code) &&
    typeof value.species === "string" && isSpecies(value.species) &&
    typeof value.category === "string" && isCategory(value.category) &&
    Number.isFinite(value.weight) && Number.isInteger(value.lifeMin) && Number.isInteger(value.lifeMax) &&
    typeof value.hypoallergenic === "boolean" && typeof value.available === "boolean" &&
    typeof value.addedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.addedAt) &&
    Number.isFinite(Date.parse(value.addedAt)) && typeof value.description === "string" &&
    typeof value.imageAlt === "string" && Array.isArray(value.stats) && value.stats.every(isStat);
}

export function isOwnerTip(value: unknown): value is OwnerTip {
  return isRecord(value) && typeof value.id === "string" && typeof value.breedId === "string" &&
    typeof value.author === "string" && typeof value.text === "string";
}

function decode(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    throw new ServiceError("Некоректний JSON у відповіді сервісу");
  }
}

export function parseList<T>(json: string, guard: Guard<T>, strictList = false): T[] {
  const data = decode(json);
  if (Array.isArray(data)) return data.filter(guard);
  if (strictList === false) return [];
  throw new ServiceError("Очікувався масив записів");
}

export function parseOne<T>(json: string, guard: Guard<T>): T {
  const data = decode(json);
  if (guard(data)) return data;
  throw new ServiceError("Некоректна структура відповіді сервісу");
}

interface PageResponse {
  first: number;
  prev: number | null;
  pages: number;
  items: number;
  data: unknown[];
}

function natural(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function isPageResponse(value: unknown): value is PageResponse {
  return isRecord(value) && value.first === 1 && natural(value.pages) && value.pages >= 1 &&
    (value.prev === null || (natural(value.prev) && value.prev > 0 && value.prev < value.pages)) &&
    natural(value.items) && Array.isArray(value.data);
}

export function parsePageResponse(value: unknown): Page<Breed> | null {
  if (isPageResponse(value) === false) return null;
  const page = value.prev === null ? value.first : value.prev + 1;
  return { page, pages: value.pages, total: value.items, data: value.data.filter(isBreed) };
}
