import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  updateProductCategory as updateProductCategoryApi,
  uploadProductCategoryImage,
} from "@/services/apiProductCategories";
import { productCategoriesKeys } from "./queryKeyFactory";
import { interestingProductsKeys } from "@/features/interesting-products/queryKeyFactory";
import toast from "react-hot-toast";

export function useUpdateProductCategory(onImageSaved) {
  const queryClient = useQueryClient();

  const { isPending: isUpdating, mutate: updateProductCategory } = useMutation({
    mutationFn: async ({ id, changes, image }) => {
      if (image instanceof File) {
        const category = await uploadProductCategoryImage(id, image);
        onImageSaved(category.image);
      }
      if (Object.keys(changes).length) {
        return updateProductCategoryApi(id, changes);
      }
    },
    onSuccess: () => {
      toast.success("La catégorie de produit a bien été modifiée");
      queryClient.invalidateQueries({ queryKey: interestingProductsKeys.all() });
    },
    onError: (err) => toast.error(err.message),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: productCategoriesKeys.all() }),
  });

  return { isUpdating, updateProductCategory };
}
