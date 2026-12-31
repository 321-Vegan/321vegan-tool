import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteProductCategory as deleteProductCategoryApi } from "@/services/apiProductCategories";
import { productCategoriesKeys } from "./queryKeyFactory";
import { productsKeys } from "@/features/products/queryKeyFactory";
import { interestingProductsKeys } from "@/features/interesting-products/queryKeyFactory";
import toast from "react-hot-toast";

export function useDeleteProductCategory() {
  const queryClient = useQueryClient();

  const { isPending: isDeleting, mutate: deleteProductCategory } = useMutation({
    mutationFn: deleteProductCategoryApi,
    onSuccess: (_, { id }) => {
      toast.success("La catégorie de produit a bien été supprimée");
      queryClient.removeQueries({ queryKey: productCategoriesKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: productsKeys.all() });
      queryClient.invalidateQueries({ queryKey: interestingProductsKeys.all() });
      queryClient.invalidateQueries({
        queryKey: productCategoriesKeys.all(),
      });
    },
    onError: (err) => toast.error(err.message),
  });

  return { isDeleting, deleteProductCategory };
}
