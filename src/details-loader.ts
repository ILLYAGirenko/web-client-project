import type { BreedService } from "./breed-service.js";
import type { Breed } from "./types/breed.js";
import type { OwnerTip } from "./types/owner-tip.js";

export interface DetailsData {
  item: Breed;
  tips: OwnerTip[] | null;
  similar: Breed[];
}

export async function loadDetails(service: BreedService, id: string): Promise<DetailsData> {
  const [breed, tips] = await Promise.allSettled([service.getItem(id), service.getOwnerTips(id)]);
  if (breed.status === "rejected") throw breed.reason;
  const item = breed.value;
  const group = await service.getByCategory(item.category);
  return {
    item,
    tips: tips.status === "fulfilled" ? tips.value : null,
    similar: group.filter(other => other.id !== item.id).slice(0, 3),
  };
}
