import type { LookupResult } from "./collection.js";
import type { BreedStat } from "./types/breed.js";
import { fillBreed, requireElement } from "./dom.js";

function renderStats(body: HTMLTableSectionElement, stats: readonly BreedStat[]) {
  const doc = body.ownerDocument;
  for (const { metric, male, female } of stats) {
    const row = doc.createElement("tr");
    const heading = doc.createElement("th");
    heading.scope = "row";
    heading.textContent = metric;
    row.append(heading);
    for (const value of [male, female]) {
      const cell = doc.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    body.append(row);
  }
}

export function renderDetails(
  result: LookupResult, template: HTMLTemplateElement, heading: HTMLHeadingElement, crumb: HTMLElement,
): void {
  const item = result.status === "found" ? result.item : undefined;
  const doc = template.ownerDocument;
  const title = item?.title ?? "Позицію не знайдено";
  doc.title = `${title} — ЛапаДовідник`;
  heading.textContent = title;
  crumb.textContent = title;
  if (!item) {
    const link = doc.createElement("a");
    link.href = "./index.html#catalog";
    link.textContent = "Повернутися до каталогу";
    template.replaceWith(link);
    return;
  }

  const content = doc.importNode(template.content, true);
  const find = (selector: string) => requireElement(content, selector, HTMLElement);
  if (item.code === "golden-retriever") {
    const source = doc.createElement("source");
    source.type = "image/webp";
    source.srcset = "./images/breeds/golden-retriever-800.webp";
    find("picture").prepend(source);
  }
  fillBreed(content, item, true);
  find("#description p").textContent = item.description;
  find("figcaption").textContent = item.title;
  find(".allergy").textContent = item.hypoallergenic ? "Так" : "Ні";
  renderStats(requireElement(content, "tbody", HTMLTableSectionElement), item.stats);
  template.replaceWith(content);
}
