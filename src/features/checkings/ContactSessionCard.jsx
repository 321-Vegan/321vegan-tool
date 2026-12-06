import { useEffect, useState } from "react";
import styled from "styled-components";

import ButtonGroup from "@/ui/ButtonGroup";
import Button from "@/ui/Button";
import Modal from "@/ui/Modal";
import Empty from "@/ui/Empty";
import Spinner from "@/ui/Spinner";

import ProductInfo from "@/features/products/ProductInfo";
import ProductLockedBox from "@/features/products/ProductLockedBox";
import UpdateProductForm from "@/features/products/UpdateProductForm";
import { useProductByEan } from "@/features/products/useProductByEan";
import { useProductLock } from "@/features/products/useProductLock";
import GenerateCheckingMessage from "./GenerateCheckingMessage";
import { isToContact } from "./useContactSessionProducts";
import { useCreateChecking } from "./useCreateChecking";
import { useUpdateProduct } from "@/features/products/useUpdateProduct";

import { HiOutlineCheck, HiOutlineForward } from "react-icons/hi2";

// Session action bar: product edition on the left, contact actions in the
// middle, validation on the right — the reading order matches the workflow.
const SessionActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1.2rem;
`;

// Card shown for each product during a contact session: the product detail,
// with the session actions below.
function ContactSessionCard({ ean, onClose, onSkip }) {
  const { isPending, product, refetch } = useProductByEan(ean);
  const { isCreating, createChecking } = useCreateChecking();
  const { isUpdating, updateProduct } = useUpdateProduct();

  // Soft confirmation for the contact registration: the first click switches
  // the button to a confirmation label, the second one sends. The state is
  // local to the card, which is remounted for each product (keyed by ean).
  const [isConfirmingContact, setIsConfirmingContact] = useState(false);

  // Contacted (by the contributor or someone else) or changed since the
  // session started: go to the next product
  const isAlreadyHandled = !isPending && product && !isToContact(product);
  useEffect(() => {
    if (isAlreadyHandled) onClose();
  }, [isAlreadyHandled, onClose]);

  const {
    isPending: isPendingLock,
    holder: lockHolder,
    renew,
  } = useProductLock(product?.id, {
    enabled: Boolean(product && !isAlreadyHandled),
    onFreed: refetch,
  });

  // A product update releases the lock on the API side: take it back
  const updatedAt = product?.updated_at;
  useEffect(() => {
    if (updatedAt) renew();
  }, [updatedAt, renew]);

  if (isPending || isPendingLock || isAlreadyHandled) return <Spinner />;

  if (!product) return <Empty message="Produit inconnu" />;

  if (lockHolder)
    return <ProductLockedBox ean={ean} lock={lockHolder} onSkip={onSkip} />;

  const { brand } = product;

  // The contact is dated now, the product state changes and the card moves
  // on to the next product.
  function handleRegisterContact() {
    if (!isConfirmingContact) {
      setIsConfirmingContact(true);
      return;
    }

    createChecking(
      {
        requested_on: new Date(),
        product_id: product.id,
        response: product.problem_description,
      },
      {
        onSuccess: () => {
          updateProduct({
            newData: { ...product, state: "WAITING_BRAND_REPLY" },
            id: product.id,
          });
        },
      },
    );
  }

  return (
    <>
      <ProductInfo product={product} />

      <Modal>
        <SessionActions>
          {/* Édition de la fiche produit */}
          <Modal.Open opens="edit">
            <Button $variation="secondary">Modifier le produit</Button>
          </Modal.Open>

          {/* Prise de contact : formulaire de la marque ou génération d'un message */}
          <ButtonGroup $variation="center">
            <Modal.Open opens="generate-message">
              <Button $variation="primary">Générer un message</Button>
            </Modal.Open>
            {brand?.root_contact_form_url && (
              <a
                href={brand.root_contact_form_url}
                target="_blank"
                rel="noreferrer"
              >
                <Button $variation="primary">Ouvrir le formulaire</Button>
              </a>
            )}
          </ButtonGroup>

          {/* Validation de la prise de contact : un clic arme, deux clics envoient */}
          <Button
            $variation="confirm"
            onClick={handleRegisterContact}
            disabled={isCreating || isUpdating}
          >
            {isConfirmingContact
              ? "Confirmer la prise de contact"
              : "Enregistrer une prise de contact"}
            {isConfirmingContact ? <HiOutlineCheck /> : <HiOutlineForward />}
          </Button>
        </SessionActions>

        <Modal.Window name="generate-message">
          <GenerateCheckingMessage product={product} />
        </Modal.Window>

        <Modal.Window name="edit">
          <UpdateProductForm productToUpdate={product} />
        </Modal.Window>
      </Modal>
    </>
  );
}

export default ContactSessionCard;
