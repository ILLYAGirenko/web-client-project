import { photoUrl, requireElement } from "./dom.js";
export function createBreedJsonLd(item, url) {
    const photo = photoUrl(item.code);
    return JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Thing",
        name: item.title,
        description: item.description,
        url: url.href,
        image: photo ? new URL(photo, url).href : undefined,
    });
}
export function updateDetailsMetadata(doc, item) {
    const canonical = requireElement(doc, 'link[rel="canonical"]', HTMLLinkElement);
    const url = new URL(canonical.href);
    url.searchParams.set("id", item.id);
    canonical.href = url.href;
    const title = item.title + " — ЛапаДовідник";
    requireElement(doc, "title", HTMLTitleElement).textContent = title;
    requireElement(doc, 'meta[name="description"]', HTMLMetaElement).content = item.description;
    for (const [name, value] of Object.entries({ title, description: item.description, url: url.href })) {
        requireElement(doc, 'meta[property="og:' + name + '"]', HTMLMetaElement).content = value;
    }
    const schema = doc.createElement("script");
    schema.type = "application/ld+json";
    schema.textContent = createBreedJsonLd(item, url);
    doc.head.append(schema);
}
//# sourceMappingURL=metadata.js.map