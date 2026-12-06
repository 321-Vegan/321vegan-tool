import { useCreateChecking } from "./useCreateChecking";
import { useUpdateProduct } from "@/features/products/useUpdateProduct";

// Register a contact request to the brand of a product: the request is created
// (the product problem is what the brand has to answer) and the product moves
// to WAITING_BRAND_REPLY ("Contacté").
export function useRegisterContact() {
  const { isCreating, createChecking } = useCreateChecking();
  const { isUpdating, updateProduct } = useUpdateProduct();

  function registerContact({ product, requestedOn }, { onSuccess } = {}) {
    createChecking(
      {
        requested_on: requestedOn,
        product_id: product.id,
        response: product.problem_description,
      },
      {
        onSuccess: () => {
          updateProduct(
            {
              newData: { ...product, state: "WAITING_BRAND_REPLY" },
              id: product.id,
            },
            { onSuccess },
          );
        },
      },
    );
  }

  return { isRegistering: isCreating || isUpdating, registerContact };
}
