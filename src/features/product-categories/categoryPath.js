export function categoryPath(category) {
  return category.category_tree?.join(" › ") || category.name;
}
