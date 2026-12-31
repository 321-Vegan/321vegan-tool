import { useQuery } from "@tanstack/react-query";

import { matchRetailChain } from "@/services/apiRetailChains";
import { getOffProduct } from "@/services/apiOpenFoodFacts";

const ERROR_MESSAGE = "Open Food Facts ne répond pas.";

function offOptions(ean) {
  return {
    queryKey: ["openFoodFacts", ean],
    queryFn: () => getOffProduct(ean),
    staleTime: Infinity,
    retry: false,
    meta: { errorMessage: ERROR_MESSAGE },
  };
}

export function useOffProduct(ean) {
  return useQuery(offOptions(ean));
}

// What Open Food Facts knows of the organic label and the stores of a product:
// `catalog` is { isBio, chainIds, unknownStores }, null when it isn't there and
// undefined when Open Food Facts could not be read.
export function useOffCatalog(ean) {
  const { data: product, isLoading: isLoadingProduct } = useOffProduct(ean);
  const { data: catalog, isLoading } = useQuery({
    queryKey: ["openFoodFacts", ean, "catalog", product?.stores],
    enabled: product !== undefined,
    retry: false,
    meta: { errorMessage: "Recherche des enseignes impossible." },
    queryFn: async () => {
      if (!product) return null;
      const stores = [
        ...new Set(
          (product.stores ?? "")
            .split(",")
            .map((store) => store.trim())
            .filter(Boolean),
        ),
      ];
      const matches = await Promise.all(stores.map(matchRetailChain));
      return {
        isBio: Boolean(product.labels_tags?.includes("en:organic")),
        chainIds: [...new Set(matches.filter((id) => id != null))],
        unknownStores: stores.filter((_, i) => matches[i] == null),
      };
    },
  });
  return { catalog, isLoading: isLoadingProduct || isLoading };
}
