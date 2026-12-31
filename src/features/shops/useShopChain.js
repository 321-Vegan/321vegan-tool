import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { matchRetailChain } from "@/services/apiRetailChains";
import { retailChainsKeys } from "@/features/retail-chains/queryKeyFactory";

function useChainMatch(name) {
  const { data } = useQuery({
    queryKey: retailChainsKeys.match(name),
    queryFn: () => matchRetailChain(name),
    placeholderData: keepPreviousData,
  });
  return data;
}

// The chain a shop will have once saved, following the API: a corrected name
// moves the shop to the chain it matches, unless its chain was set by hand.
export function useShopChain(shop, name) {
  const saved = shop.retail_chain_id ?? null;
  const [chosen, setChosen] = useState(undefined);
  const [typedName, setTypedName] = useState(shop.name);

  useEffect(() => {
    const timer = setTimeout(() => setTypedName(name), 400);
    return () => clearTimeout(timer);
  }, [name]);

  const savedMatch = useChainMatch(shop.name);
  const typedMatch = useChainMatch(typedName);

  const isChosen = chosen !== undefined;
  const isAutomatic =
    !isChosen && savedMatch !== undefined && savedMatch === saved;
  let chainId = saved;
  if (isChosen) chainId = chosen;
  else if (isAutomatic && typedMatch !== undefined) chainId = typedMatch;

  return { chainId, isChosen, isAutomatic, chooseChain: setChosen };
}
