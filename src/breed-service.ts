import type { Breed, SizeGroup } from "./types/breed.js";
import type { OwnerTip } from "./types/owner-tip.js";

export interface BreedService {
  getItems(signal?: AbortSignal): Promise<Breed[]>;
  getItem(id: string, signal?: AbortSignal): Promise<Breed>;
  getByCategory(category: SizeGroup, signal?: AbortSignal): Promise<Breed[]>;
  searchItems(query: string, signal?: AbortSignal): Promise<Breed[]>;
  getOwnerTips(id: string, signal?: AbortSignal): Promise<OwnerTip[]>;
}
