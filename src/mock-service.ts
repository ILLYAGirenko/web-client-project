import type { Breed } from "./types/breed.js";
import { paginate } from "./paginate.js";
import type { BreedService } from "./breed-service.js";
import { breeds } from "./data.js";
import { ownerTips } from "./owner-tips-data.js";
import { applyFilters, filterByQuery, filterByCategory, findById } from "./collection.js";
import { delay } from "./delay.js";
import { NotFoundError, ServiceError } from "./errors.js";
import { isBreed, isOwnerTip, parseList, parseOne } from "./parse.js";

export interface MockOptions {
  minDelay: number;
  maxDelay: number;
  failureRate: number;
  random: () => number;
  createId: () => string;
  initial?: readonly Breed[];
  onChange?: (items: readonly Breed[]) => void;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelay: 300, maxDelay: 1200, failureRate: 0, random: Math.random,
  createId: () => crypto.randomUUID(),
};

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const options = { ...DEFAULT_MOCK_OPTIONS };
  const ms = Number(params.get("delay")?.trim() || NaN);
  const rate = Number(params.get("failureRate")?.trim() || NaN);
  if (Number.isInteger(ms) && ms >= 0 && ms <= 2147483647) {
    options.minDelay = ms;
    options.maxDelay = ms;
  }
  if (rate >= 0 && rate <= 1) options.failureRate = rate;
  return options;
}

export function createMockService(options: Partial<MockOptions> = {}): BreedService {
  const { minDelay, maxDelay, random, failureRate, createId } = { ...DEFAULT_MOCK_OPTIONS, ...options };
  const records = [...(options.initial ?? breeds)];

  function requireItem(id: string) {
    const item = findById(records, id);
    if (item === undefined) throw new NotFoundError(id);
    return item;
  }

  async function request<T>(read: () => T, signal?: AbortSignal): Promise<T> {
    const ms = minDelay === maxDelay ? minDelay : minDelay + Math.floor(random() * (maxDelay - minDelay + 1));
    await delay(ms, signal);
    if (failureRate > 0 && random() < failureRate) throw new ServiceError("Збій сервісу даних");
    return read();
  }

  return {
    getPage: (query, signal) => request(() =>
      structuredClone(paginate(applyFilters(records, query), query.page)), signal),
    createItem: (data, signal) => request(() => {
      const item = { ...structuredClone(data), id: createId() };
      records.push(item);
      options.onChange?.(records);
      return structuredClone(item);
    }, signal),
    updateItem: (id, patch, signal) => request(() => {
      const original = requireItem(id);
      const item = { ...original, ...patch, id };
      records[records.indexOf(original)] = item;
      options.onChange?.(records);
      return structuredClone(item);
    }, signal),
    deleteItem: (id, signal) => request(() => {
      records.splice(records.indexOf(requireItem(id)), 1);
      options.onChange?.(records);
    }, signal),
    getItems: signal => request(() => parseList(JSON.stringify(records), isBreed), signal),
    getItem: (id, signal) => request(() => {
      const item = requireItem(id);
      return parseOne(JSON.stringify(item), isBreed);
    }, signal),
    getByCategory: (category, signal) =>
      request(() => parseList(JSON.stringify(filterByCategory(records, category)), isBreed), signal),
    searchItems: (query, signal) =>
      request(() => parseList(JSON.stringify(filterByQuery(records, query)), isBreed), signal),
    getOwnerTips: (id, signal) =>
      request(() => parseList(JSON.stringify(ownerTips.filter(tip => tip.breedId === id)), isOwnerTip), signal),
  };
}
