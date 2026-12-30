import { createCard } from "./card.js";
import { bindValidation } from "./form-validation.js";
export function formDataToItem(data) {
    const text = name => data.get(name)?.trim() || null;
    const number = name => text(name) === null ? null : Number(text(name));
    const image = data.get("image");
    return {
        ...(data.has("id") && { id: text("id") }),
        title: text("title")?.replace(/\s+/g, " ") ?? null,
        code: text("code"),
        species: text("species"),
        category: text("category"),
        weight: number("weight"),
        lifeMin: number("lifeMin"),
        lifeMax: number("lifeMax"),
        addedAt: text("addedAt"),
        description: text("description"),
        hypoallergenic: data.has("hypoallergenic"),
        image: image?.name ? image : null,
    };
}
export function fillForm(form, item) {
    for (const field of form.elements) {
        if (!field.name || field.type === "file")
            continue;
        const value = item[field.name];
        if (field.type === "checkbox")
            field.defaultChecked = value;
        else if (field.type === "select-one") {
            for (const option of field.options)
                option.defaultSelected = option.value === value;
        }
        else
            field.defaultValue = value;
    }
    form.reset();
}
export function setupAdmin(form, items, original) {
    const preview = document.querySelector("#preview");
    const list = preview.querySelector("ul");
    const json = preview.querySelector("pre");
    const template = document.querySelector("#breed-template");
    let imageUrl;
    function clearPreview() {
        if (imageUrl)
            URL.revokeObjectURL(imageUrl);
        imageUrl = null;
        preview.hidden = true;
        list.replaceChildren();
        json.textContent = "";
    }
    function showPreview() {
        const item = formDataToItem(new FormData(form));
        imageUrl = item.image ? URL.createObjectURL(item.image) : null;
        const card = createCard({
            ...item,
            id: item.id ?? "preview-breed",
            available: true,
            imageAlt: item.title,
            previewImage: imageUrl ?? (original ? `./images/breeds/${original.code}-800.jpg` : null),
        }, template, true);
        list.replaceChildren(card);
        json.textContent = JSON.stringify({ ...item, image: item.image?.name ?? null }, null, 2);
        preview.hidden = false;
        preview.focus();
    }
    bindValidation(form, { items, id: original?.id }, showPreview, clearPreview);
}
//# sourceMappingURL=form-data.js.map