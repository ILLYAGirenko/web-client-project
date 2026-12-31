import { buildCatalogParams } from "./catalog-query.js";
import type { BreedService } from "./breed-service.js";
import { normalize } from "./collection.js";
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError, isTimeoutError } from "./errors.js";
import { parsePageResponse, isBreed, isOwnerTip, parseList, parseOne } from "./parse.js";

export type FetchFn = typeof fetch;

export function buildUrl(base: string, path: string, params: Record<string, string> = {}): URL {
  const url = new URL(path, base);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
  const contains = normalize(query);
  if (contains === "") return {};
  return { _where: JSON.stringify({ or: [{ title: { contains } }, { description: { contains } }] }) };
}

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export function createRequestInit(method: HttpMethod, signal?: AbortSignal, data?: object): RequestInit {
  const headers: Record<string, string> = { Accept: "application/json" };
  const init: RequestInit = { method, headers, signal };
  if (method === "POST" || method === "PATCH") {
    headers["Content-Type"] = "application/json";
    const body: Record<string, unknown> = { ...data };
    delete body.id;
    init.body = JSON.stringify(body);
  }
  return init;
}

export async function requestText(
  fetchFn: FetchFn, url: URL, signal?: AbortSignal, method: HttpMethod = "GET", data?: object,
): Promise<string> {
  try {
    signal?.throwIfAborted();
    const response = await fetchFn(url, createRequestInit(method, signal, data));
    if (response.ok === false) throw new HttpError(response.status);
    return await response.text();
  } catch (error) {
    signal?.throwIfAborted();
    if (error instanceof HttpError || isAbortError(error) || isTimeoutError(error)) throw error;
    throw new NetworkError(error);
  }
}

function parseResponse<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new ParseError(error);
  }
}

export function createHttpService(base: string, fetchFn: FetchFn = fetch): BreedService {
  async function getList<T>(
    path: string, params: Record<string, string>, guard: (value: unknown) => value is T, signal?: AbortSignal,
  ): Promise<T[]> {
    const text = await requestText(fetchFn, buildUrl(base, path, params), signal);
    return parseResponse(() => parseList(text, guard, true));
  }

  async function byId(id: string, method: HttpMethod, signal?: AbortSignal, data?: object) {
    if (id === "" || id === "." || id === "..") throw new NotFoundError(id);
    const url = buildUrl(base, `breeds/${encodeURIComponent(id)}`);
    try {
      return await requestText(fetchFn, url, signal, method, data);
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) throw new NotFoundError(id);
      throw error;
    }
  }

  return {
    async getPage(query, signal) {
      const text = await requestText(fetchFn, buildUrl(base, "breeds", buildCatalogParams(query)), signal);
      const page = parseResponse(() => parsePageResponse(JSON.parse(text)));
      if (page === null) throw new ParseError();
      return page;
    },
    async createItem(item, signal) {
      const data = { ...item, lifeAverage: (item.lifeMin + item.lifeMax) / 2 };
      const text = await requestText(fetchFn, buildUrl(base, "breeds"), signal, "POST", data);
      return parseResponse(() => parseOne(text, isBreed));
    },
    async updateItem(id, patch, signal) {
      const text = await byId(id, "PATCH", signal, patch);
      return parseResponse(() => parseOne(text, isBreed));
    },
    async deleteItem(id, signal) {
      await byId(id, "DELETE", signal);
    },
    getItems: signal => getList("breeds", {}, isBreed, signal),
    searchItems: (query, signal) => getList("breeds", buildSearchParams(query), isBreed, signal),
    getByCategory: (category, signal) => getList("breeds", { category }, isBreed, signal),
    getOwnerTips: (breedId, signal) => getList("tips", { breedId }, isOwnerTip, signal),
    async getItem(id, signal) {
      const text = await byId(id, "GET", signal);
      return parseResponse(() => parseOne(text, isBreed));
    },
  };
}
