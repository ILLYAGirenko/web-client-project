export const SIZE_GROUPS = ["small", "medium", "large", "unassigned"] as const;
export type SizeGroup = typeof SIZE_GROUPS[number];

export const SPECIES = ["dog", "cat"] as const;
export type Species = typeof SPECIES[number];

export interface BreedStat {
  metric: string;
  male: string;
  female: string;
}

export interface Breed {
  readonly id: string;
  title: string;
  code: string;
  species: Species;
  category: SizeGroup;
  weight: number;
  lifeMin: number;
  lifeMax: number;
  hypoallergenic: boolean;
  addedAt: string;
  description: string;
  imageAlt: string;
  available: boolean;
  stats: readonly BreedStat[];
}

export type NewBreed = Omit<Breed, "id">;
