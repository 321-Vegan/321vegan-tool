import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createProduct as createProductApi,
  uploadProductImage,
} from "@/services/apiProducts";
import { productsKeys } from "./queryKeyFactory";
import toast from "react-hot-toast";

export function useCreateProduct() {
  const queryClient = useQueryClient();

  const { isPending: isCreating, mutate: createProduct } = useMutation({
    mutationFn: async ({
      state,
      status,
      product_type,
      brand_id,
      ean,
      name,
      description,
      problem_description,
      biodynamic,
      has_non_vegan_old_receipe,
      image,
    }) => {
      let product = await createProductApi({
        state,
        status,
        product_type,
        ean,
        name,
        description,
        problem_description,
        biodynamic,
        has_non_vegan_old_receipe,
        brand_id: brand_id || null,
      });
      if (image) {
        try {
          product = await uploadProductImage(product.id, image);
        } catch {
          toast.error(
            "Produit créé. L’envoi de la photo a échoué. Vous pouvez la réajouter depuis sa fiche.",
          );
          return product;
        }
      }
      toast.success("Le produit a bien été créé");
      return product;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: productsKeys.all(),
      });
    },
    onError: (err) => toast.error(err.message),
  });

  return { isCreating, createProduct };
}
