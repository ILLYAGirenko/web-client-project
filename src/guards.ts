import { SIZE_GROUPS, SPECIES, type SizeGroup, type Species } from "./types/breed.js";
import { SORT_KEYS, type SortKey, type FilterState } from "./types/filter-state.js";
import { RATINGS, type Rating } from "./types/validation.js";

export function isCategory(value: string): value is SizeGroup {
  return SIZE_GROUPS.some(group => group === value);
}

export function isCategoryFilter(value: string): value is FilterState["category"] {
  return value === "" || isCategory(value);
}

export function isSpecies(value: string): value is Species {
  return SPECIES.some(species => species === value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some(key => key === value);
}

export function isRating(value: number): value is Rating {
  return RATINGS.some(rating => rating === value);
}
