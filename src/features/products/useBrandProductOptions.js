import { useQuery } from "@tanstack/react-query";
import { getProductsByBrand } from "@/services/apiProducts";
import { productsKeys } from "./queryKeyFactory";

function toEanOptions(products) {
  return products
    .map((product) => ({
      value: product.ean,
      label: `${product.name || "Produit sans nom"} (${product.ean})`,
      product,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "fr"));
}

export function useBrandProductOptions(brandId, productType = null) {
  return useQuery({
    queryKey: productsKeys.byBrand(brandId, productType),
    queryFn: ({ signal }) => getProductsByBrand(brandId, productType, signal),
    enabled: Boolean(brandId),
    select: toEanOptions,
  });
}
