import { createCard } from "./card.js";
import { loadDetails } from "./details-loader.js";
import { NotFoundError } from "./errors.js";
import { setupFeedback } from "./feedback.js";
import { fillBreed, requireElement } from "./dom.js";
function renderStats(body, stats) {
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
export function renderDetails(result, template, heading, crumb) {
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
    const find = (selector) => requireElement(content, selector, HTMLElement);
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
function renderRelated({ tips, similar }) {
    const list = requireElement(document, "#tips ul", HTMLUListElement);
    if (tips === null || tips.length === 0) {
        const message = document.createElement("p");
        message.textContent = tips === null ? "Поради тимчасово недоступні" : "Порад поки немає";
        list.replaceWith(message);
    }
    else {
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
export async function showDetails(service, id) {
    const start = performance.now();
    const status = requireElement(document, "#details-status", HTMLElement);
    const template = requireElement(document, "#details-template", HTMLTemplateElement);
    const heading = requireElement(document, "h1", HTMLHeadingElement);
    const crumb = requireElement(document, '.breadcrumbs [aria-current="page"]', HTMLElement);
    status.textContent = "Завантаження…";
    try {
        if (id === null)
            throw new NotFoundError("");
        const data = await loadDetails(service, id);
        renderDetails({ status: "found", item: data.item }, template, heading, crumb);
        renderRelated(data);
        setupFeedback(requireElement(document, "#review-form", HTMLFormElement), data.item.id);
        requireElement(document, "#review", HTMLElement).hidden = false;
        const back = requireElement(document, "#back-to-card", HTMLAnchorElement);
        back.href = `./index.html#${encodeURIComponent(data.item.id)}`;
        back.hidden = false;
        status.remove();
        if (location.hash)
            document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            renderDetails({ status: "not-found", id }, template, heading, crumb);
            status.remove();
        }
        else {
            console.error(error);
            status.classList.add("load-error");
            status.textContent = "Не вдалося завантажити дані породи. Спробуйте ще раз.";
        }
    }
    finally {
        console.log(`Завантаження деталей — ${Math.round(performance.now() - start)} мс`);
    }
}
//# sourceMappingURL=details.js.map