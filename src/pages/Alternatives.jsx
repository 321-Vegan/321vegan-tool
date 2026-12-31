import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  HiChevronDown,
  HiChevronRight,
  HiOutlineFolderOpen,
  HiPlus,
} from "react-icons/hi2";
import styled from "styled-components";

import { useCurrentUserContext } from "@/contexts/CurrentUserContext";
import AddCategoryProduct from "@/features/alternatives/AddCategoryProduct";
import {
  FoodProductList,
  VegandexProductList,
} from "@/features/alternatives/CategoryProductList";
import CreateProductCategoryForm from "@/features/product-categories/CreateProductCategoryForm";
import { productCategoriesKeys } from "@/features/product-categories/queryKeyFactory";
import { getProductCategories } from "@/services/apiProductCategories";
import ButtonIcon from "@/ui/ButtonIcon";
import ButtonText from "@/ui/ButtonText";
import Heading from "@/ui/Heading";
import Modal from "@/ui/Modal";
import Spinner from "@/ui/Spinner";

const Tree = styled.ul`
  border: 1px solid var(--color-grey-200);
  border-radius: var(--border-radius-md);
  background: var(--color-grey-0);
  & > li + li {
    border-top: 1px solid var(--color-grey-200);
  }
`;
const BranchHeader = styled.div`
  padding: 0.8rem 1.6rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  & svg {
    display: block;
  }
`;
const Toggle = styled.button`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.8rem 0;
  border: 0;
  background: transparent;
  text-align: left;
  font-weight: 600;
  & svg {
    flex-shrink: 0;
    color: var(--color-brand-700);
  }
`;
const Contents = styled.div`
  border-left: 2px solid var(--color-grey-200);
  margin: 0 1.6rem 1.6rem 2.4rem;
  padding-left: 1.6rem;
  font-size: 1.4rem;
  &:empty {
    display: none;
  }
  & > ul + section,
  & > section + section {
    margin-top: 1.2rem;
  }
`;

function CategoryBranch({ category, categories, childrenByParent, canEdit }) {
  const [open, setOpen] = useState(false);
  const children = childrenByParent.get(category.id);
  const isRoot = category.parent_category_id == null;
  const addAction = isRoot ? "Ajouter une sous-catégorie" : "Ajouter un produit";
  return (
    <li>
      <BranchHeader>
        <Toggle aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <HiChevronDown /> : <HiChevronRight />} {category.name}
        </Toggle>
        {canEdit && (
          <Modal>
            <Modal.Open opens="add">
              <ButtonIcon
                type="button"
                aria-label={`${addAction} à ${category.name}`}
                title={addAction}
              >
                <HiPlus aria-hidden="true" />
              </ButtonIcon>
            </Modal.Open>
            <Modal.Window name="add">
              {isRoot ? (
                <CreateProductCategoryForm
                  parent={category}
                  onCreated={() => setOpen(true)}
                />
              ) : (
                <AddCategoryProduct category={category} categories={categories} />
              )}
            </Modal.Window>
          </Modal>
        )}
      </BranchHeader>
      {open && (
        <Contents>
          {children && (
            <ul>
              {children.map((child) => (
                <CategoryBranch
                  key={child.id}
                  category={child}
                  categories={categories}
                  childrenByParent={childrenByParent}
                  canEdit={canEdit}
                />
              ))}
            </ul>
          )}
          {!isRoot && (
            <FoodProductList
              category={category}
              categories={categories}
              canEdit={canEdit}
              showHeading={Boolean(children)}
            />
          )}
          <VegandexProductList category={category} includeUnpublished={canEdit} />
        </Contents>
      )}
    </li>
  );
}

export default function Alternatives() {
  const { hasAccess } = useCurrentUserContext();
  const canEdit = hasAccess("contributor");
  const { data: categories, isPending, isError, refetch } = useQuery({
    queryKey: productCategoriesKeys.tree(canEdit),
    queryFn: () => getProductCategories(canEdit),
  });
  const childrenByParent = useMemo(() => {
    const groups = new Map();
    const sorted = [...(categories ?? [])].sort((a, b) =>
      a.name.localeCompare(b.name, "fr"),
    );
    for (const category of sorted) {
      const parent = category.parent_category_id ?? null;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(category);
    }
    return groups;
  }, [categories]);

  return (
    <>
      <Heading as="h1">
        <HiOutlineFolderOpen /> Alternatives
      </Heading>
      {isPending ? (
        <Spinner />
      ) : isError ? (
        <p role="alert">
          Chargement des catégories impossible.{" "}
          <ButtonText onClick={() => refetch()}>Réessayer</ButtonText>
        </p>
      ) : categories.length === 0 ? (
        <p>
          Aucune catégorie de produits.{" "}
          {hasAccess("admin") && (
            <Link to="/categories">Gérer les catégories</Link>
          )}
        </p>
      ) : (
        <Tree aria-label="Catégories alimentaires">
          {childrenByParent.get(null)?.map((category) => (
            <CategoryBranch
              key={category.id}
              category={category}
              categories={categories}
              childrenByParent={childrenByParent}
              canEdit={canEdit}
            />
          ))}
        </Tree>
      )}
    </>
  );
}
