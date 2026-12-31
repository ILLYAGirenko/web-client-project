import type { BreedPatch } from "./types/breed-patch.js";
import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { Breed, NewBreed, SizeGroup } from "./types/breed.js";
import type { OwnerTip } from "./types/owner-tip.js";

export interface CatalogOperations {
  getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Breed>>;
  createItem(item: NewBreed, signal?: AbortSignal): Promise<Breed>;
  updateItem(id: string, patch: BreedPatch, signal?: AbortSignal): Promise<Breed>;
  deleteItem(id: string, signal?: AbortSignal): Promise<void>;
}

export interface BreedService {
  getItems(signal?: AbortSignal): Promise<Breed[]>;
  getItem(id: string, signal?: AbortSignal): Promise<Breed>;
  getByCategory(category: SizeGroup, signal?: AbortSignal): Promise<Breed[]>;
  searchItems(query: string, signal?: AbortSignal): Promise<Breed[]>;
  getOwnerTips(id: string, signal?: AbortSignal): Promise<OwnerTip[]>;
}
