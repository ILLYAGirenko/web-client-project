import { normalize } from "./collection.js";
export function createHighlightedText(title, query) {
    const fragment = document.createDocumentFragment();
    const term = normalize(query);
    const text = title.toLocaleLowerCase("uk-UA");
    function appendText(value) {
        const node = document.createTextNode("");
        node.textContent = value;
        fragment.append(node);
    }
    let start = 0;
    while (term) {
        const index = text.indexOf(term, start);
        if (index === -1)
            break;
        const mark = document.createElement("mark");
        mark.textContent = title.slice(index, index + term.length);
        appendText(title.slice(start, index));
        fragment.append(mark);
        start = index + term.length;
    }
    appendText(title.slice(start));
    return fragment;
}
//# sourceMappingURL=highlight.js.map