import type { BreedService } from "./breed-service.js";
import type { Breed } from "./types/breed.js";
import type { OwnerTip } from "./types/owner-tip.js";

export interface DetailsData {
  item: Breed;
  tips: OwnerTip[] | null;
  similar: Breed[];
}

export async function loadDetails(
  service: BreedService, id: string, onItem?: (item: Breed) => void,
): Promise<DetailsData> {
  const tipsRequest = service.getOwnerTips(id).catch(() => null);
  const item = await service.getItem(id);
  onItem?.(item);
  const [group, tips] = await Promise.all([service.getByCategory(item.category), tipsRequest]);
  return {
    item,
    tips,
    similar: group.filter(other => other.id !== item.id).slice(0, 3),
  };
}
