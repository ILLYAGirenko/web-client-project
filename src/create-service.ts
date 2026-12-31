import type { BreedService } from "./breed-service.js";
import { API_BASE_URL, REQUEST_TIMEOUT_MS, readDataSource } from "./config.js";
import { createHttpService } from "./http-service.js";
import { withTimeout } from "./latest-request.js";
import { createMockService, readMockOptions } from "./mock-service.js";
import { isBreed, parseList } from "./parse.js";
import { retry } from "./retry.js";

// Переносимо зміни між HTML-сторінками вкладки лише до ручного оновлення.
function browserMock(url: URL): BreedService {
  const options = readMockOptions(url.search);
  if (typeof window === "undefined") return createMockService(options);
  const key = "lapa:breeds:" + new URL(".", url).pathname;
  const navigation = performance.getEntriesByType("navigation")[0];
  if (navigation instanceof PerformanceNavigationTiming && navigation.type === "reload") {
    sessionStorage.removeItem(key);
  }
  const saved = sessionStorage.getItem(key);
  return createMockService({
    ...options,
    initial: saved ? parseList(saved, isBreed) : undefined,
    onChange: items => sessionStorage.setItem(key, JSON.stringify(items)),
  });
}

export function createService(url = new URL(location.href)): BreedService {
  const service = readDataSource(url) === "api"
    ? createHttpService(API_BASE_URL)
    : browserMock(url);

  function run<T>(operation: (signal: AbortSignal) => Promise<T>, signal = new AbortController().signal) {
    return retry(() => withTimeout(operation, signal, REQUEST_TIMEOUT_MS), { signal });
  }

  function write<T>(operation: (signal: AbortSignal) => Promise<T>, signal = new AbortController().signal) {
    return withTimeout(operation, signal, REQUEST_TIMEOUT_MS);
  }

  return {
    getPage: (query, signal) => run(timed => service.getPage(query, timed), signal),
    createItem: (item, signal) => write(timed => service.createItem(item, timed), signal),
    updateItem: (id, patch, signal) => write(timed => service.updateItem(id, patch, timed), signal),
    deleteItem: (id, signal) => write(timed => service.deleteItem(id, timed), signal),
    getItems: signal => run(timed => service.getItems(timed), signal),
    getItem: (id, signal) => run(timed => service.getItem(id, timed), signal),
    searchItems: (query, signal) => run(timed => service.searchItems(query, timed), signal),
    getByCategory: (group, signal) => run(timed => service.getByCategory(group, timed), signal),
    getOwnerTips: (id, signal) => run(timed => service.getOwnerTips(id, timed), signal),
  };
}
