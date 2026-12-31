export const productCategoriesKeys = {
  all: () => ["productCategories"],
  tree: (includeUnpublished) => [
    ...productCategoriesKeys.all(),
    "tree",
    includeUnpublished,
  ],
  lists: () => [...productCategoriesKeys.all(), "list"],
  list: (filters, sortBy, page, size) => [
    ...productCategoriesKeys.lists(),
    filters,
    sortBy,
    page,
    size,
  ],
  deletionPreview: (id) => [...productCategoriesKeys.all(), "deletion-preview", id],
  details: () => [...productCategoriesKeys.all(), "detail"],
  detail: (id) => [...productCategoriesKeys.details(), id],
};
