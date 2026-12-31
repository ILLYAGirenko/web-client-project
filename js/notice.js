export function pageUrl(path, id) {
    const url = new URL(path, location.href);
    const params = new URLSearchParams(location.search);
    for (const key of ["source", "delay", "failureRate"]) {
        const value = params.get(key);
        if (value !== null)
            url.searchParams.set(key, value);
    }
    if (id)
        url.searchParams.set("id", id);
    return url;
}
//# sourceMappingURL=notice.js.map