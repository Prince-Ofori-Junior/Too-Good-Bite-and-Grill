window.searchMenuProducts = function (products, query) {
  const normalize = value => String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");

  const normalizedQuery = normalize(query);
  const terms = normalizedQuery.split(" ").filter(Boolean);

  if (!terms.length) return [];

  return products
    .map((product, index) => {
      const name = normalize(product.name);
      const category = normalize(product.category);
      const description = normalize(product.description);
      const text = `${name} ${category} ${description}`;

      if (!terms.every(term => text.includes(term))) return null;
      if (new Set(terms).size !== terms.length && !text.includes(normalizedQuery)) return null;

      const nameWords = name.split(" ");
      let score = name.startsWith(normalizedQuery) ? 100 : name.includes(normalizedQuery) ? 50 : 0;

      for (const term of terms) {
        if (nameWords.some(word => word.startsWith(term))) {
          score += 12;
        } else if (name.includes(term)) {
          score += 8;
        } else if (category.includes(term)) {
          score += 5;
        }
      }

      return { product, index, score };
    })
    .filter(Boolean)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .map(result => result.product);
};
