import { buildCatalogParams } from "./catalog-query.js";
import { normalize } from "./collection.js";
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError, isTimeoutError } from "./errors.js";
import { parsePageResponse, isBreed, isOwnerTip, parseList, parseOne } from "./parse.js";
export function buildUrl(base, path, params = {}) {
    const url = new URL(path, base);
    for (const [key, value] of Object.entries(params))
        url.searchParams.set(key, value);
    return url;
}
export function buildSearchParams(query) {
    const contains = normalize(query);
    if (contains === "")
        return {};
    return { _where: JSON.stringify({ or: [{ title: { contains } }, { description: { contains } }] }) };
}
export function createRequestInit(method, signal, data) {
    const headers = { Accept: "application/json" };
    const init = { method, headers, signal };
    if (method === "POST" || method === "PATCH") {
        headers["Content-Type"] = "application/json";
        const body = { ...data };
        delete body.id;
        init.body = JSON.stringify(body);
    }
    return init;
}
export async function requestText(fetchFn, url, signal, method = "GET", data) {
    try {
        signal?.throwIfAborted();
        const response = await fetchFn(url, createRequestInit(method, signal, data));
        if (response.ok === false)
            throw new HttpError(response.status);
        return await response.text();
    }
    catch (error) {
        signal?.throwIfAborted();
        if (error instanceof HttpError || isAbortError(error) || isTimeoutError(error))
            throw error;
        throw new NetworkError(error);
    }
}
function parseResponse(parse) {
    try {
        return parse();
    }
    catch (error) {
        throw new ParseError(error);
    }
}
export function createHttpService(base, fetchFn = fetch) {
    async function getList(path, params, guard, signal) {
        const text = await requestText(fetchFn, buildUrl(base, path, params), signal);
        return parseResponse(() => parseList(text, guard, true));
    }
    async function byId(id, method, signal, data) {
        if (id === "" || id === "." || id === "..")
            throw new NotFoundError(id);
        const url = buildUrl(base, `breeds/${encodeURIComponent(id)}`);
        try {
            return await requestText(fetchFn, url, signal, method, data);
        }
        catch (error) {
            if (error instanceof HttpError && error.status === 404)
                throw new NotFoundError(id);
            throw error;
        }
    }
    return {
        async getPage(query, signal) {
            const text = await requestText(fetchFn, buildUrl(base, "breeds", buildCatalogParams(query)), signal);
            const page = parseResponse(() => parsePageResponse(JSON.parse(text)));
            if (page === null)
                throw new ParseError();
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
//# sourceMappingURL=http-service.js.map