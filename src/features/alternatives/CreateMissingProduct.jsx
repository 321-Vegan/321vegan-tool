import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import CreateBrandForm from "@/features/brands/CreateBrandForm";
import OffDataBox from "@/features/products/OffDataBox";
import { productsKeys } from "@/features/products/queryKeyFactory";
import {
  getBrandLookalike,
  getBrandsForSelect,
  toBrandOption,
} from "@/services/apiBrands";
import { createProduct } from "@/services/apiProducts";
import Button from "@/ui/Button";
import Checkbox from "@/ui/Checkbox";
import Form from "@/ui/Form";
import FormRow from "@/ui/FormRow";
import Input from "@/ui/Input";
import Select from "@/ui/Select";
import Spinner from "@/ui/Spinner";
import { useOffProduct } from "./useOffProduct";

function CreateForm({ ean, offProduct, isOffDown, offBrand, onCreated }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(
    offProduct?.product_name_fr || offProduct?.product_name || "",
  );
  const [brand, setBrand] = useState(offBrand);
  const [isVegan, setIsVegan] = useState(false);
  const { mutate, isPending, error } = useMutation({
    mutationFn: () =>
      createProduct({
        ean,
        name: name.trim(),
        brand_id: brand?.value ?? null,
        product_type: "FOOD",
        status: "VEGAN",
        // An admin still has to publish it
        state: "WAITING_PUBLISH",
      }),
    onSuccess: (product) => {
      toast.success("Produit créé. Complétez-le pour l'ajouter.");
      queryClient.invalidateQueries({ queryKey: productsKeys.all() });
      onCreated(product);
    },
  });
  const isReady = Boolean(name.trim()) && isVegan;

  return (
    <Form
      type="modal"
      onSubmit={(event) => {
        event.preventDefault();
        if (isReady && !isPending) mutate();
      }}
    >
      {offProduct ? (
        <OffDataBox
          imageSrc={offProduct.image_url}
          ingredients={offProduct.ingredients_text}
          additives={offProduct.additives_tags}
          brandName={offProduct.brands}
          productName={offProduct.product_name}
        />
      ) : (
        <p>
          {isOffDown
            ? "Open Food Facts ne répond pas"
            : "Ce produit n'est pas dans Open Food Facts"}{" "}
          : ses ingrédients sont à vérifier sur l&apos;emballage ou le site de
          la marque.
        </p>
      )}
      <FormRow label="Dénomination">
        <Input
          type="text"
          id="missing-product-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={isPending}
          required
        />
      </FormRow>
      <FormRow label="Marque">
        <Select
          name="missing-product-brand"
          aria-label="Marque"
          selection={brand}
          onChange={(_, option) => setBrand(option)}
          getOptions={getBrandsForSelect}
          createComponent={<CreateBrandForm prefillName={offProduct?.brands} />}
          disabled={isPending}
          isSearchable
          isNullable
        />
      </FormRow>
      <FormRow label="Vérification">
        <Checkbox
          name="missing-product-vegan"
          checked={isVegan}
          onChange={(event) => setIsVegan(event.target.checked)}
          disabled={isPending}
          required
        >
          J&apos;ai vérifié les ingrédients, ce produit est vegan
        </Checkbox>
      </FormRow>
      {error && <p role="alert">{error.message}</p>}
      <FormRow>
        <Button type="submit" disabled={!isReady || isPending}>
          Créer et continuer
        </Button>
      </FormRow>
    </Form>
  );
}

// Creates a product missing from the database, from its barcode, with what
// Open Food Facts knows of it.
function CreateMissingProduct({ ean, onCreated }) {
  const off = useOffProduct(ean);
  const brandName = off.data?.brands?.split(",")[0].trim();
  const brand = useQuery({
    queryKey: ["brands", "lookalike", brandName],
    enabled: Boolean(brandName),
    // Without a match, the brand is chosen by hand
    queryFn: () =>
      getBrandLookalike(brandName)
        .then((match) => (match ? toBrandOption(match) : null))
        .catch(() => null),
  });

  if (off.isLoading || brand.isLoading) return <Spinner />;

  return (
    <CreateForm
      ean={ean}
      offProduct={off.data ?? null}
      isOffDown={off.isError}
      offBrand={brand.data ?? null}
      onCreated={onCreated}
    />
  );
}

export default CreateMissingProduct;
