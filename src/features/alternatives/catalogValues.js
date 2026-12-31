// What an alternative needs besides its category: the organic label and the
// chains selling it.
export function catalogValues(product) {
  return {
    is_bio: product?.is_bio ?? null,
    retail_chain_ids: product?.retail_chains?.map(({ id }) => id) ?? [],
  };
}

// Only the edited values, to leave the others as they are on the API.
export function catalogChanges(product, values) {
  const saved = catalogValues(product);
  const changes = {};
  if (values.is_bio !== saved.is_bio) changes.is_bio = values.is_bio;
  const ids = new Set(values.retail_chain_ids);
  if (
    ids.size !== saved.retail_chain_ids.length ||
    saved.retail_chain_ids.some((id) => !ids.has(id))
  )
    changes.retail_chain_ids = values.retail_chain_ids;
  return changes;
}
