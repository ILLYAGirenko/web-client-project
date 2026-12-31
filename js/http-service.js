import { normalize } from "./collection.js";
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError, isTimeoutError } from "./errors.js";
import { isBreed, isOwnerTip, parseList, parseOne } from "./parse.js";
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
export async function requestText(fetchFn, url, signal) {
    try {
        signal?.throwIfAborted();
        const response = await fetchFn(url, { signal, headers: { Accept: "application/json" } });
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
    return {
        getItems: signal => getList("breeds", {}, isBreed, signal),
        searchItems: (query, signal) => getList("breeds", buildSearchParams(query), isBreed, signal),
        getByCategory: (category, signal) => getList("breeds", { category }, isBreed, signal),
        getOwnerTips: (breedId, signal) => getList("tips", { breedId }, isOwnerTip, signal),
        async getItem(id, signal) {
            if (id === "" || id === "." || id === "..")
                throw new NotFoundError(id);
            const url = buildUrl(base, `breeds/${encodeURIComponent(id)}`);
            try {
                const text = await requestText(fetchFn, url, signal);
                return parseResponse(() => parseOne(text, isBreed));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404)
                    throw new NotFoundError(id);
                throw error;
            }
        },
    };
}
//# sourceMappingURL=http-service.js.map