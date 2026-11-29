import { useQuery } from "@tanstack/react-query";

import { getSearchRestaurants } from "@/services/apiRestaurants";
import { restaurantsKeys } from "./queryKeyFactory";

const MAX_RESULTS = 10;

// The deleted (or refused) places and the ones being contacted at the same
// address and city, case-insensitive: often the same place, already handled.
// The restaurant itself is left out.
export function useSameAddressRestaurants({ id, address, city }) {
  const sameAddress = address?.trim();
  const sameCity = city?.trim();

  const filters = [
    { field: "address__ilike", value: sameAddress },
    ...(sameCity ? [{ field: "city__ilike", value: sameCity }] : []),
  ];

  const {
    isPending,
    data: { deleted, contacted } = { deleted: [], contacted: [] },
    error,
  } = useQuery({
    queryKey: restaurantsKeys.sameAddress(sameAddress, sameCity),
    queryFn: async () => {
      const [deleted, contacted] = await Promise.all([
        getSearchRestaurants({
          filters: [...filters, { field: "date_deleted__isnull", value: false }],
          sortBy: "date_deleted-desc",
          page: 1,
          size: MAX_RESULTS,
        }),
        getSearchRestaurants({
          filters: [
            ...filters,
            { field: "validated", value: false },
            { field: "contacted", value: true },
          ],
          sortBy: "updated_at-desc",
          page: 1,
          size: MAX_RESULTS,
        }),
      ]);
      return { deleted: deleted.data, contacted: contacted.data };
    },
    // A caterer without storefront may have no address
    enabled: Boolean(sameAddress),
  });

  return {
    isPending,
    error,
    deleted: deleted.filter((other) => other.id !== id),
    contacted: contacted.filter((other) => other.id !== id),
  };
}
