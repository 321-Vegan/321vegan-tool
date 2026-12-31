import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HiArrowRight, HiPencil, HiXMark } from "react-icons/hi2";
import toast from "react-hot-toast";
import styled from "styled-components";

import { categoryPath } from "@/features/product-categories/categoryPath";
import { productsKeys } from "@/features/products/queryKeyFactory";
import { updateProduct } from "@/services/apiProducts";
import Button from "@/ui/Button";
import ButtonGroup from "@/ui/ButtonGroup";
import ButtonIcon from "@/ui/ButtonIcon";
import Heading from "@/ui/Heading";
import Modal from "@/ui/Modal";
import SelectHtml from "@/ui/SelectHtml";
import EditCatalog from "./EditCatalog";

const Actions = styled.div`
  display: flex;
  gap: 0.4rem;
  & > button {
    display: inline-flex;
    align-items: center;
  }
`;
const RemoveButton = styled(ButtonIcon)`
  & svg {
    color: var(--color-red-700);
  }
  &:hover {
    background-color: var(--color-red-100);
  }
`;

const Panel = styled.div`
  display: grid;
  gap: 1.6rem;
  width: min(52rem, 75vw);
  & label {
    display: grid;
    gap: 0.6rem;
  }
`;

function ChangeProductCategory({
  product,
  destinations = [],
  remove = false,
  onCloseModal,
}) {
  const queryClient = useQueryClient();
  const [chosenId, setChosenId] = useState("");
  const target = destinations.find((item) => String(item.id) === chosenId);
  const action = remove ? "Retirer" : "Déplacer";
  const title = remove ? "Retirer le produit ?" : "Déplacer le produit";
  const { mutate, isPending, error } = useMutation({
    mutationFn: () =>
      updateProduct(product.id, { category_id: remove ? null : target.id }),
    onSuccess: () => {
      toast.success(
        remove
          ? "Produit retiré de la catégorie."
          : "Catégorie du produit mise à jour.",
      );
      queryClient.invalidateQueries({ queryKey: productsKeys.all() });
      onCloseModal();
    },
  });

  return (
    <Panel role="dialog" aria-label={title}>
      <Heading as="h2">{title}</Heading>
      {!remove && (
        <label>
          Catégorie de destination
          <SelectHtml
            value={chosenId}
            onChange={(event) => setChosenId(event.target.value)}
            disabled={isPending}
            options={[
              { value: "", label: "Choisir une catégorie" },
              ...destinations
                .map((item) => ({ value: item.id, label: categoryPath(item) }))
                .sort((a, b) => a.label.localeCompare(b.label, "fr")),
            ]}
          />
        </label>
      )}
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
          disabled={isPending || (!remove && !target)}
        >
          {action}
        </Button>
      </ButtonGroup>
    </Panel>
  );
}

export default function ProductCategoryActions({ product, destinations }) {
  const name = product.name || product.ean;
  return (
    <Actions>
      <Modal>
        <Modal.Open opens="catalog">
          <ButtonIcon
            type="button"
            aria-label={`Modifier le bio et les enseignes de ${name}`}
            title="Modifier le bio et les enseignes"
          >
            <HiPencil aria-hidden="true" />
          </ButtonIcon>
        </Modal.Open>
        <Modal.Window name="catalog">
          <EditCatalog product={product} />
        </Modal.Window>
        <Modal.Open opens="move">
          <ButtonIcon
            type="button"
            aria-label={`Déplacer ${name} vers une autre catégorie`}
            title="Déplacer vers une autre catégorie"
            disabled={destinations.length === 0}
          >
            <HiArrowRight aria-hidden="true" />
          </ButtonIcon>
        </Modal.Open>
        <Modal.Window name="move">
          <ChangeProductCategory
            product={product}
            destinations={destinations}
          />
        </Modal.Window>
        <Modal.Open opens="remove">
          <RemoveButton
            type="button"
            aria-label={`Retirer ${name} de la catégorie`}
            title="Retirer de la catégorie"
          >
            <HiXMark aria-hidden="true" />
          </RemoveButton>
        </Modal.Open>
        <Modal.Window name="remove">
          <ChangeProductCategory product={product} remove />
        </Modal.Window>
      </Modal>
    </Actions>
  );
}
