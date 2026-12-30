import { SIZE_GROUPS, SPECIES } from "./types/breed.js";
import { SORT_KEYS } from "./types/filter-state.js";
import { RATINGS } from "./types/validation.js";
export function isCategory(value) {
    return SIZE_GROUPS.some(group => group === value);
}
export function isCategoryFilter(value) {
    return value === "" || isCategory(value);
}
export function isSpecies(value) {
    return SPECIES.some(species => species === value);
}
export function isSortKey(value) {
    return SORT_KEYS.some(key => key === value);
}
export function isRating(value) {
    return RATINGS.some(rating => rating === value);
}
//# sourceMappingURL=guards.js.map