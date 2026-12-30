const collator = new Intl.Collator("uk-UA");
export function normalize(text) {
    return text.trim().toLocaleLowerCase("uk-UA");
}
export function filterByQuery(items, query) {
    const term = normalize(query);
    if (!term)
        return items;
    return items.filter(item => normalize(item.title).includes(term) || normalize(item.description).includes(term));
}
export function filterByCategory(items, category) {
    return category ? items.filter(item => item.category === category) : items;
}
const lifeAverage = item => (item.lifeMin + item.lifeMax) / 2;
const comparators = {
    "name-asc": (a, b) => collator.compare(a.title, b.title),
    "weight-asc": (a, b) => a.weight - b.weight,
    "weight-desc": (a, b) => b.weight - a.weight,
    "life-desc": (a, b) => lifeAverage(b) - lifeAverage(a),
    "date-desc": (a, b) => b.addedAt.localeCompare(a.addedAt),
};
export function getComparator(key) {
    return Object.hasOwn(comparators, key) ? comparators[key] : comparators["name-asc"];
}
export function applyFilters(items, state) {
    const matches = filterByQuery(items, state.q);
    return filterByCategory(matches, state.category)
        .filter(item => !state.hypoallergenic || item.hypoallergenic)
        .toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const { sum, ...stats } = items.reduce((result, item) => {
        result.count++;
        result.sum += item.weight;
        if (item.hypoallergenic)
            result.hypoallergenic++;
        if (!result.lightest || item.weight < result.lightest.weight)
            result.lightest = item;
        if (!result.heaviest || item.weight > result.heaviest.weight)
            result.heaviest = item;
        return result;
    }, { count: 0, sum: 0, lightest: null, heaviest: null, hypoallergenic: 0 });
    return { ...stats, average: stats.count ? sum / stats.count : null };
}
export function countByCategory(items) {
    return items.reduce((counts, item) => {
        counts[item.category]++;
        return counts;
    }, { small: 0, medium: 0, large: 0, unassigned: 0 });
}
//# sourceMappingURL=collection.js.map