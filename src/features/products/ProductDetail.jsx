import { useNavigate } from "react-router-dom";

import { useCurrentUserContext } from "@/contexts/CurrentUserContext";
import { useGoBack } from "@/hooks/useGoBack";
import { useProduct } from "./useProduct";
import { useUpdateProduct } from "./useUpdateProduct";
import { useDeleteProduct } from "./useDeleteProduct";

import Row from "@/ui/Row";
import Heading from "@/ui/Heading";
import ButtonGroup from "@/ui/ButtonGroup";
import ButtonText from "@/ui/ButtonText";
import Button from "@/ui/Button";
import Modal from "@/ui/Modal";
import ConfirmAction from "@/ui/ConfirmAction";
import Empty from "@/ui/Empty";
import Spinner from "@/ui/Spinner";

import UpdateProductForm from "./UpdateProductForm";
import ProductInfo from "./ProductInfo";
import CreateCheckingForm from "@/features/checkings/CreateCheckingForm";
import GenerateCheckingMessage from "@/features/checkings/GenerateCheckingMessage";

function ProductDetail() {
  const navigate = useNavigate();
  const goBack = useGoBack();
  const { isPending, product } = useProduct();
  const { isUpdating: isPublishing, updateProduct } = useUpdateProduct();
  const { isDeleting, deleteProduct } = useDeleteProduct();
  const { hasAccess } = useCurrentUserContext();

  const isWorking = isPublishing || isDeleting;

  function publish() {
    updateProduct({
      newData: { ...product, state: "PUBLISHED" },
      id: product.id,
    });
  }

  if (isPending) return <Spinner />;

  if (!product) return <Empty message="Produit inconnu" />;

  const { id: productId, ean, state } = product;

  return (
    <>
      <Row type="horizontal">
        <Heading as="h1">Détail du produit #{productId}</Heading>
        <ButtonText onClick={goBack}>&larr; Retour</ButtonText>
      </Row>

      <ProductInfo product={product} />

      <Modal>
        <ButtonGroup $variation="end">
          {hasAccess("contributor") && (
            <Button
              $variation="info"
              onClick={() => navigate(`/products/register/${ean}`)}
            >
              Vérifier
            </Button>
          )}
          {hasAccess("admin") && state === "WAITING_PUBLISH" && (
            <Modal.Open opens="publish">
              <Button $variation="confirm" disabled={isWorking}>
                Publier
              </Button>
            </Modal.Open>
          )}
          {hasAccess("contributor") && (
            <>
              {["NEED_CONTACT", "WAITING_BRAND_REPLY"].includes(state) && (
                <>
                  <Modal.Open opens="generate-email">
                    <Button $variation="warning">Générer un message</Button>
                  </Modal.Open>

                  <Modal.Open opens="register-request">
                    <Button $variation="warning">Contacter</Button>
                  </Modal.Open>
                </>
              )}
              <Modal.Open opens="edit">
                <Button $variation="accent">Éditer</Button>
              </Modal.Open>

              <Modal.Open opens="delete">
                <Button $variation="danger" disabled={isWorking}>
                  Supprimer
                </Button>
              </Modal.Open>
            </>
          )}
          <Button $variation="secondary" onClick={goBack}>
            Retour
          </Button>
        </ButtonGroup>

        <Modal.Window name="edit">
          <UpdateProductForm productToUpdate={product} />
        </Modal.Window>

        <Modal.Window name="generate-email">
          <GenerateCheckingMessage product={product} />
        </Modal.Window>

        <Modal.Window name="register-request">
          <CreateCheckingForm product={product} />
        </Modal.Window>

        <Modal.Window name="publish">
          <ConfirmAction
            variation="confirm"
            title="Publier un produit"
            message="Êtes-vous sûr de vouloir publier ce produit ?"
            onConfirm={() => publish()}
            disabled={isWorking}
          />
        </Modal.Window>

        <Modal.Window name="delete">
          <ConfirmAction
            variation="delete"
            title="Supprimer un produit"
            message="Cette action est irréversible. Êtes-vous sûr de vouloir supprimer définitivement ce produit ?"
            onConfirm={() =>
              deleteProduct(productId, {
                onSettled: () => navigate(-1),
              })
            }
            disabled={isWorking}
          />
        </Modal.Window>
      </Modal>
    </>
  );
}

export default ProductDetail;
