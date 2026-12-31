import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { saveRetailChain as saveRetailChainApi } from "@/services/apiRetailChains";
import { retailChainsKeys } from "./queryKeyFactory";

export function useSaveRetailChain() {
  const queryClient = useQueryClient();

  const { isPending: isSaving, mutate: saveRetailChain } = useMutation({
    mutationFn: saveRetailChainApi,
    onSuccess: () => {
      toast.success("L'enseigne a bien été enregistrée");
      queryClient.invalidateQueries({ queryKey: retailChainsKeys.all() });
    },
    onError: (err) => toast.error(err.message),
  });

  return { isSaving, saveRetailChain };
}
