import { formatDistanceFromNow, formatDate } from "@/utils/helpers";

import { useCurrentUserContext } from "@/contexts/CurrentUserContext";
import ConfirmDeleteProductCategory from "./ConfirmDeleteProductCategory";

import Table from "@/ui/Table";
import Menus from "@/ui/Menus";
import Stacked from "@/ui/Stacked";
import NoDataItem from "@/ui/NoDataItem";
import Modal from "@/ui/Modal";
import ImageDetail from "@/ui/ImageDetail";

import UpdateProductCategoryForm from "./UpdateProductCategoryForm";
import CreateProductCategoryForm from "./CreateProductCategoryForm";

import { HiPencil, HiPlus, HiTrash } from "react-icons/hi2";

function ProductCategoryTableRow({ productCategory }) {
  const { hasAccess } = useCurrentUserContext();
  const {
    id: productCategoryId,
    name,
    created_at,
    updated_at,
    parent,
    image,
  } = productCategory;

  return (
    <Table.Row>
      <ImageDetail path={image} alt={`Logo ${name}`} />

      <Stacked>{name}</Stacked>

      {parent ? (
        <Stacked>
          <span>{parent.name}</span>
          <span>
            {[...parent.category_tree.filter((n) => n !== parent.name)]
              .reverse()
              .join(", ")}
          </span>
        </Stacked>
      ) : (
        <NoDataItem>Aucune</NoDataItem>
      )}

      <Stacked>
        <span>{formatDate(created_at)}</span>
        <span>{formatDistanceFromNow(created_at)}</span>
      </Stacked>

      <Stacked>
        <span>{formatDate(updated_at)}</span>
        <span>{formatDistanceFromNow(updated_at)}</span>
      </Stacked>

      {hasAccess("contributor") && (
        <Modal>
          <Menus.Menu>
            <Menus.Toggle id={productCategoryId} />
            <Menus.List id={productCategoryId}>
              <Modal.Open opens="add-subcategory">
                <Menus.Button icon={<HiPlus />}>
                  Ajouter une sous-catégorie
                </Menus.Button>
              </Modal.Open>
              <Modal.Open opens="edit">
                <Menus.Button icon={<HiPencil />}>Éditer</Menus.Button>
              </Modal.Open>

              {hasAccess("admin") && (
                <Modal.Open opens="delete">
                  <Menus.Button icon={<HiTrash />}>Supprimer</Menus.Button>
                </Modal.Open>
              )}
            </Menus.List>
          </Menus.Menu>

          <Modal.Window name="add-subcategory">
            <CreateProductCategoryForm parent={productCategory} />
          </Modal.Window>
          <Modal.Window name="edit">
            <UpdateProductCategoryForm
              productCategoryToUpdate={productCategory}
            />
          </Modal.Window>

          {hasAccess("admin") && (
            <Modal.Window name="delete">
              <ConfirmDeleteProductCategory category={productCategory} />
            </Modal.Window>
          )}
        </Modal>
      )}
    </Table.Row>
  );
}

export default ProductCategoryTableRow;
