import { createCard } from "./card.js";
import type { DetailsData } from "./details-loader.js";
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
  const title = item?.title ?? "Породу не знайдено";
  requireElement(doc, "title", HTMLTitleElement).textContent = `${title} — ЛапаДовідник`;
  heading.textContent = title;
  crumb.textContent = title;
  if (item === undefined) {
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
  if (item.stats.length) renderStats(requireElement(content, "tbody", HTMLTableSectionElement), item.stats);
  else {
    const message = doc.createElement("p");
    message.textContent = "Показники ще не додано.";
    find(".measurements").replaceWith(message);
  }
  template.replaceWith(content);
}

export function renderRelated({ tips, similar }: DetailsData): void {
  const list = requireElement(document, "#tips ul", HTMLUListElement);
  if (tips === null || tips.length === 0) {
    const message = document.createElement("p");
    message.textContent = tips === null ? "Поради тимчасово недоступні" : "Порад поки немає";
    list.replaceWith(message);
  } else {
    for (const tip of tips) {
      const entry = document.createElement("li");
      const author = document.createElement("strong");
      author.textContent = tip.author;
      const text = document.createElement("p");
      text.textContent = tip.text;
      entry.append(author, text);
      list.append(entry);
    }
  }
  const cards = requireElement(document, "#similar ul", HTMLUListElement);
  const template = requireElement(document, "#breed-template", HTMLTemplateElement);
  cards.replaceChildren(...similar.map(item => createCard(item, template, false)));
  if (similar.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "Інших порід цієї групи немає.";
    cards.append(empty);
  }
}
