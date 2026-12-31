import { useQuery } from "@tanstack/react-query";

import { getRetailChains } from "@/services/apiRetailChains";
import { retailChainsKeys } from "./queryKeyFactory";

export function useRetailChains() {
  const { isPending, data } = useQuery({
    queryKey: retailChainsKeys.all(),
    queryFn: getRetailChains,
  });

  return { isPending, retailChains: data ?? [] };
}
