export const NOTICES = {
  created: "Позицію додано",
  updated: "Зміни збережено",
  deleted: "Позицію видалено",
} as const;
export type Notice = keyof typeof NOTICES;

export function readNotice(value: string | null): Notice | null {
  return value === "created" || value === "updated" || value === "deleted" ? value : null;
}

export function showNotice(element: HTMLElement): void {
  const url = new URL(location.href);
  const notice = readNotice(url.searchParams.get("notice"));
  element.textContent = notice ? NOTICES[notice] : "";
  if (url.searchParams.has("notice")) {
    url.searchParams.delete("notice");
    history.replaceState(history.state, "", url);
  }
}

export function pageUrl(path: string, id?: string, notice?: Notice): URL {
  const url = new URL(path, location.href);
  const params = new URLSearchParams(location.search);
  for (const key of ["source", "delay", "failureRate"]) {
    const value = params.get(key);
    if (value !== null) url.searchParams.set(key, value);
  }
  if (id) url.searchParams.set("id", id);
  if (notice) url.searchParams.set("notice", notice);
  return url;
}
