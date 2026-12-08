import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mergeBrand as mergeBrandApi } from "@/services/apiBrands";
import { brandsKeys } from "./queryKeyFactory";
import { productsKeys } from "@/features/products/queryKeyFactory";
import { interestingProductsKeys } from "@/features/interesting-products/queryKeyFactory";
import toast from "react-hot-toast";

export function useMergeBrand() {
  const queryClient = useQueryClient();

  const { isPending: isMerging, mutate: mergeBrand } = useMutation({
    mutationFn: ({ id, sourceId }) => mergeBrandApi(id, sourceId),
    onSuccess: () => {
      toast.success("Les marques ont bien été fusionnées");
      // Not awaited: the page of the deleted brand can be left at once,
      // instead of refetching it first
      [brandsKeys, productsKeys, interestingProductsKeys].forEach((keys) =>
        queryClient.invalidateQueries({ queryKey: keys.all() }),
      );
    },
    onError: (err) => toast.error(err.message),
  });

  return { isMerging, mergeBrand };
}
