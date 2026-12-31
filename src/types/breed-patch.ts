import type { NewBreed } from "./breed.js";

export type EditableBreed = Omit<NewBreed, "stats" | "imageAlt" | "available">;
export type BreedPatch = Partial<EditableBreed> & { lifeAverage?: number };
