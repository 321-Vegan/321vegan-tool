import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import styled from "styled-components";

import { productsKeys } from "@/features/products/queryKeyFactory";
import { updateProduct } from "@/services/apiProducts";
import Button from "@/ui/Button";
import ButtonGroup from "@/ui/ButtonGroup";
import Heading from "@/ui/Heading";
import CatalogFields from "./CatalogFields";
import { catalogChanges, catalogValues } from "./catalogValues";

const Panel = styled.div`
  display: grid;
  gap: 1.6rem;
  width: min(80rem, 78vw);
  /* Room for the list of chains, which opens under the last field */
  min-height: 42rem;
  align-content: start;
`;

function EditCatalog({ product, onCloseModal }) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState(() => catalogValues(product));
  const changes = catalogChanges(product, values);
  const { mutate, isPending, error } = useMutation({
    mutationFn: () => updateProduct(product.id, changes),
    onSuccess: () => {
      toast.success("Produit mis à jour.");
      queryClient.invalidateQueries({ queryKey: productsKeys.all() });
      onCloseModal();
    },
  });

  return (
    <Panel role="dialog" aria-label="Bio et enseignes">
      <Heading as="h2">{product.name || product.ean}</Heading>
      <div>
        <CatalogFields
          ean={product.ean}
          values={values}
          onChange={setValues}
          disabled={isPending}
        />
      </div>
      {error && <p role="alert">{error.message}</p>}
      <ButtonGroup $variation="end">
        <Button
          $variation="secondary"
          onClick={onCloseModal}
          disabled={isPending}
        >
          Annuler
        </Button>
        <Button
          onClick={() => mutate()}
          disabled={isPending || !Object.keys(changes).length}
        >
          Enregistrer
        </Button>
      </ButtonGroup>
    </Panel>
  );
}

export default EditCatalog;
