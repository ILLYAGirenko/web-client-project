import { DEFAULT_STATE } from "./types/filter-state.js";
import { readText } from "./form-values.js";
import { isCategoryFilter, isSortKey } from "./guards.js";
export function readFilterState(data) {
    const category = readText(data, "category");
    const sort = readText(data, "sort");
    return {
        q: readText(data, "q"),
        category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
        hypoallergenic: readText(data, "hypoallergenic") === "true",
        sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
    };
}
//# sourceMappingURL=filters.js.map