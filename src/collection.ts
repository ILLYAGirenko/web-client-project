import type { Breed, SizeGroup } from "./types/breed.js";
import type { FilterState, SortKey } from "./types/filter-state.js";

const collator = new Intl.Collator("uk-UA");

export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase("uk-UA");
}

function matchesQuery(item: Breed, term: string): boolean {
  return normalize(item.title).includes(term) || normalize(item.description).includes(term);
}

export function filterByQuery(items: readonly Breed[], query: string): readonly Breed[] {
  const term = normalize(query);
  return term ? items.filter((item: Breed) => matchesQuery(item, term)) : items;
}

export function filterByCategory(items: readonly Breed[], category: FilterState["category"]): readonly Breed[] {
  return category ? items.filter((item: Breed) => item.category === category) : items;
}

type Comparator<T> = (a: T, b: T) => number;

function compareByTitle(a: Breed, b: Breed): number {
  return collator.compare(a.title, b.title);
}

function lifeAverage(item: Breed): number {
  return (item.lifeMin + item.lifeMax) / 2;
}

const comparators = {
  "name-asc": compareByTitle,
  "weight-asc": (a: Breed, b: Breed) => a.weight - b.weight,
  "weight-desc": (a: Breed, b: Breed) => b.weight - a.weight,
  "life-desc": (a: Breed, b: Breed) => lifeAverage(b) - lifeAverage(a),
  "date-desc": (a: Breed, b: Breed) => b.addedAt.localeCompare(a.addedAt),
} satisfies Record<SortKey, Comparator<Breed>>;

export function getComparator(key: SortKey): Comparator<Breed> {
  return comparators[key];
}

export function applyFilters(items: readonly Breed[], state: FilterState): Breed[] {
  const matches = filterByQuery(items, state.q);
  const grouped = filterByCategory(matches, state.category);
  const result = state.hypoallergenic
    ? grouped.filter((item: Breed) => item.hypoallergenic)
    : [...grouped];
  return result.sort(getComparator(state.sort));
}

interface Statistics {
  count: number;
  hypoallergenic: number;
  average: number | null;
  lightest: Breed | null;
  heaviest: Breed | null;
}

export function calculateStats(items: readonly Breed[]): Statistics {
  let sum = 0;
  let hypoallergenic = 0;
  let lightest: Breed | null = null;
  let heaviest: Breed | null = null;
  for (const item of items) {
    sum += item.weight;
    if (item.hypoallergenic) hypoallergenic++;
    if (lightest === null || item.weight < lightest.weight) lightest = item;
    if (heaviest === null || item.weight > heaviest.weight) heaviest = item;
  }
  const count = items.length;
  return { count, hypoallergenic, average: count ? sum / count : null, lightest, heaviest };
}

export function countByCategory(items: readonly Breed[]): Record<SizeGroup, number> {
  const counts = { small: 0, medium: 0, large: 0, unassigned: 0 };
  for (const item of items) counts[item.category]++;
  return counts;
}

export function findById<T extends { readonly id: string }>(items: readonly T[], id: string): T | undefined {
  return items.find((item: T) => item.id === id);
}

export type LookupResult =
  | { status: "found"; item: Breed }
  | { status: "not-found"; id: string | null };

export function lookupItem(items: readonly Breed[], id: string | null): LookupResult {
  const item = id === null ? undefined : findById(items, id);
  return item === undefined ? { status: "not-found", id } : { status: "found", item };
}
