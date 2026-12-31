import type { BreedService } from "./breed-service.js";
import { breeds } from "./data.js";
import { ownerTips } from "./owner-tips-data.js";
import { filterByQuery, filterByCategory, findById } from "./collection.js";
import { delay } from "./delay.js";
import { NotFoundError, ServiceError } from "./errors.js";
import { isBreed, isOwnerTip, parseList, parseOne } from "./parse.js";

export interface MockOptions {
  minDelay: number;
  maxDelay: number;
  failureRate: number;
  random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelay: 300, maxDelay: 1200, failureRate: 0, random: Math.random,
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
  const { minDelay, maxDelay, random, failureRate } = { ...DEFAULT_MOCK_OPTIONS, ...options };
  async function request<T>(read: () => T, signal?: AbortSignal): Promise<T> {
    const ms = minDelay === maxDelay ? minDelay : minDelay + Math.floor(random() * (maxDelay - minDelay + 1));
    await delay(ms, signal);
    if (failureRate > 0 && random() < failureRate) throw new ServiceError("Збій сервісу даних");
    return read();
  }

  return {
    getItems: signal => request(() => parseList(JSON.stringify(breeds), isBreed), signal),
    getItem: (id, signal) => request(() => {
      const item = findById(breeds, id);
      if (item === undefined) throw new NotFoundError(id);
      return parseOne(JSON.stringify(item), isBreed);
    }, signal),
    getByCategory: (category, signal) =>
      request(() => parseList(JSON.stringify(filterByCategory(breeds, category)), isBreed), signal),
    searchItems: (query, signal) =>
      request(() => parseList(JSON.stringify(filterByQuery(breeds, query)), isBreed), signal),
    getOwnerTips: (id, signal) =>
      request(() => parseList(JSON.stringify(ownerTips.filter(tip => tip.breedId === id)), isOwnerTip), signal),
  };
}
