const OFF_API_URL = "https://world.openfoodfacts.org/api/v2";

export async function getProductData(ean) {
  const res = await fetch(
    `${OFF_API_URL}/product/${ean}?product_type=all&fields=brands,product_name_fr,product_name,image_url,ingredients_text,additives_tags`,
    {
      method: "GET",
    }
  );
  if (!res.ok) {
    throw new Error(
      `Couldn't find product #${ean}. Response status: ${res.status}`
    );
  }
  const data = await res.json();
  if (!data.product) {
    throw new Error(`Couldn't find product #${ean}`);
  }
  return data?.product;
}

const CATALOG_FIELDS =
  "brands,product_name_fr,product_name,image_url,ingredients_text,additives_tags,labels_tags,stores";

// The product on Open Food Facts, or null when it isn't there.
export async function getOffProduct(ean) {
  const res = await fetch(
    `${OFF_API_URL}/product/${ean}?product_type=all&fields=${CATALOG_FIELDS}`,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Open Food Facts: HTTP ${res.status}`);
  const data = await res.json();
  return data.product ?? null;
}
