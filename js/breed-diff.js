export const EDITABLE_FIELDS = [
    "title", "code", "species", "category", "weight", "lifeMin", "lifeMax",
    "addedAt", "description", "hypoallergenic",
];
export function diffItem(original, next) {
    const patch = {};
    function copy(key) {
        if (original[key] !== next[key])
            patch[key] = next[key];
    }
    EDITABLE_FIELDS.forEach(copy);
    const average = (next.lifeMin + next.lifeMax) / 2;
    if (average !== (original.lifeMin + original.lifeMax) / 2)
        patch.lifeAverage = average;
    return patch;
}
export function isEmptyPatch(patch) {
    return Object.keys(patch).length === 0;
}
//# sourceMappingURL=breed-diff.js.map