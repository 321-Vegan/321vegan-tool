import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { deleteRetailChain as deleteRetailChainApi } from "@/services/apiRetailChains";
import { retailChainsKeys } from "./queryKeyFactory";

export function useDeleteRetailChain() {
  const queryClient = useQueryClient();

  const { isPending: isDeleting, mutate: deleteRetailChain } = useMutation({
    mutationFn: deleteRetailChainApi,
    onSuccess: () => {
      toast.success("L'enseigne a bien été supprimée");
      queryClient.invalidateQueries({ queryKey: retailChainsKeys.all() });
    },
    onError: (err) => toast.error(err.message),
  });

  return { isDeleting, deleteRetailChain };
}
