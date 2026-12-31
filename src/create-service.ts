import type { BreedService } from "./breed-service.js";
import { API_BASE_URL, REQUEST_TIMEOUT_MS, readDataSource } from "./config.js";
import { createHttpService } from "./http-service.js";
import { withTimeout } from "./latest-request.js";
import { createMockService, readMockOptions } from "./mock-service.js";
import { retry } from "./retry.js";

export function createService(url = new URL(location.href)): BreedService {
  const service = readDataSource(url) === "api"
    ? createHttpService(API_BASE_URL)
    : createMockService(readMockOptions(url.search));

  function run<T>(operation: (signal: AbortSignal) => Promise<T>, signal = new AbortController().signal) {
    return retry(() => withTimeout(operation, signal, REQUEST_TIMEOUT_MS), { signal });
  }

  return {
    getItems: signal => run(timed => service.getItems(timed), signal),
    getItem: (id, signal) => run(timed => service.getItem(id, timed), signal),
    searchItems: (query, signal) => run(timed => service.searchItems(query, timed), signal),
    getByCategory: (group, signal) => run(timed => service.getByCategory(group, timed), signal),
    getOwnerTips: (id, signal) => run(timed => service.getOwnerTips(id, timed), signal),
  };
}
