import type { Breed } from "./types/breed.js";
import { calculateStats, countByCategory } from "./collection.js";
import { formatWeight } from "./format.js";
import { requireElement } from "./dom.js";

function describeBreed(item: Breed | null) {
  return item ? `${item.title} (${formatWeight(item.weight)})` : "—";
}

export function renderStats(panel: HTMLElement, items: readonly Breed[]) {
  const stats = calculateStats(items);
  const values = {
    average: stats.average === null ? "—" : formatWeight(stats.average),
    lightest: describeBreed(stats.lightest),
    heaviest: describeBreed(stats.heaviest),
    hypoallergenic: stats.hypoallergenic,
    ...countByCategory(items),
  };
  for (const [key, value] of Object.entries(values)) {
    requireElement(panel, `[data-stat="${key}"]`, HTMLElement).textContent = String(value);
  }
}
