import { normalize } from "./collection.js";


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
