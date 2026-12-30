export function normalize(text) {
  return text.trim().toLocaleLowerCase("uk-UA");
}

export function filterByQuery(items, query) {
  const term = normalize(query);
  if (!term) return items;
  return items.filter(item =>
    normalize(item.title).includes(term) || normalize(item.description).includes(term)
  );
}

export function filterByCategory(items, category) {
  return category ? items.filter(item => item.category === category) : items;
}
