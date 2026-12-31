export const API_BASE_URL = "http://127.0.0.1:3000/";
export const REQUEST_TIMEOUT_MS = 5000;
export type DataSource = "api" | "mock";

export function readDataSource(url: URL): DataSource {
  const requested = url.searchParams.get("source");
  if (requested === "api" || requested === "mock") return requested;
  return ["localhost", "127.0.0.1"].includes(url.hostname) ? "api" : "mock";
}
