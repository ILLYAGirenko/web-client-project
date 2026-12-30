import type { SizeGroup } from "./breed.js";

export const SORT_KEYS = ["name-asc", "weight-asc", "weight-desc", "life-desc", "date-desc"] as const;
export type SortKey = typeof SORT_KEYS[number];

export interface FilterState {
  q: string;
  category: SizeGroup | "";
  hypoallergenic: boolean;
  sort: SortKey;
}

export const DEFAULT_STATE: Readonly<FilterState> = Object.freeze({
  q: "",
  category: "",
  hypoallergenic: false,
  sort: "name-asc",
});
