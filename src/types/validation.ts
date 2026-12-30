import type { Breed } from "./breed.js";

export interface ValidationContext {
  today: string;
  items?: readonly Breed[];
  id?: string;
  minLength?: number;
  lifeMin?: string;
  file?: File | null;
}

export type Validator = (value: string, context: ValidationContext) => string;

export const RATINGS = [1, 2, 3, 4, 5] as const;
export type Rating = typeof RATINGS[number];
