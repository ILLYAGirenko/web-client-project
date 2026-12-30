const collator = new Intl.Collator("uk-UA");
export function normalize(text) {
    return text.trim().toLocaleLowerCase("uk-UA");
}
function matchesQuery(item, term) {
    return normalize(item.title).includes(term) || normalize(item.description).includes(term);
}
export function filterByQuery(items, query) {
    const term = normalize(query);
    return term ? items.filter((item) => matchesQuery(item, term)) : items;
}
export function filterByCategory(items, category) {
    return category ? items.filter((item) => item.category === category) : items;
}
function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
function lifeAverage(item) {
    return (item.lifeMin + item.lifeMax) / 2;
}
const comparators = {
    "name-asc": compareByTitle,
    "weight-asc": (a, b) => a.weight - b.weight,
    "weight-desc": (a, b) => b.weight - a.weight,
    "life-desc": (a, b) => lifeAverage(b) - lifeAverage(a),
    "date-desc": (a, b) => b.addedAt.localeCompare(a.addedAt),
};
export function getComparator(key) {
    return comparators[key];
}
export function applyFilters(items, state) {
    const matches = filterByQuery(items, state.q);
    const grouped = filterByCategory(matches, state.category);
    const result = state.hypoallergenic
        ? grouped.filter((item) => item.hypoallergenic)
        : [...grouped];
    return result.sort(getComparator(state.sort));
}
export function calculateStats(items) {
    let sum = 0;
    let hypoallergenic = 0;
    let lightest = null;
    let heaviest = null;
    for (const item of items) {
        sum += item.weight;
        if (item.hypoallergenic)
            hypoallergenic++;
        if (lightest === null || item.weight < lightest.weight)
            lightest = item;
        if (heaviest === null || item.weight > heaviest.weight)
            heaviest = item;
    }
    const count = items.length;
    return { count, hypoallergenic, average: count ? sum / count : null, lightest, heaviest };
}
export function countByCategory(items) {
    const counts = { small: 0, medium: 0, large: 0, unassigned: 0 };
    for (const item of items)
        counts[item.category]++;
    return counts;
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupItem(items, id) {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined ? { status: "not-found", id } : { status: "found", item };
}
//# sourceMappingURL=collection.js.map