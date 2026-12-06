import { useEffect } from "react";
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
import CreateCheckingForm from "./CreateCheckingForm";
import GenerateCheckingMessage from "./GenerateCheckingMessage";
import { isToContact } from "./useContactSessionProducts";

import { HiOutlineForward } from "react-icons/hi2";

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

          {/* Validation de la prise de contact */}
          <Modal.Open opens="register-contact">
            <Button $variation="confirm">
              Enregistrer une prise de contact <HiOutlineForward />
            </Button>
          </Modal.Open>
        </SessionActions>

        <Modal.Window name="generate-message">
          <GenerateCheckingMessage product={product} />
        </Modal.Window>

        {/* Once saved, the product is no longer to contact: the card moves on */}
        <Modal.Window name="register-contact">
          <CreateCheckingForm product={product} />
        </Modal.Window>

        <Modal.Window name="edit">
          <UpdateProductForm productToUpdate={product} />
        </Modal.Window>
      </Modal>
    </>
  );
}

export default ContactSessionCard;
