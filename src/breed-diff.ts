import type { BreedPatch, EditableBreed } from "./types/breed-patch.js";

export const EDITABLE_FIELDS = [
  "title", "code", "species", "category", "weight", "lifeMin", "lifeMax",
  "addedAt", "description", "hypoallergenic",
] as const satisfies readonly (keyof EditableBreed)[];

export function diffItem(original: EditableBreed, next: EditableBreed): BreedPatch {
  const patch: BreedPatch = {};
  function copy<K extends keyof EditableBreed>(key: K) {
    if (original[key] !== next[key]) patch[key] = next[key];
  }
  EDITABLE_FIELDS.forEach(copy);
  const average = (next.lifeMin + next.lifeMax) / 2;
  if (average !== (original.lifeMin + original.lifeMax) / 2) patch.lifeAverage = average;
  return patch;
}

export function isEmptyPatch(patch: BreedPatch): boolean {
  return Object.keys(patch).length === 0;
}
