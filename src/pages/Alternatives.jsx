import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  HiChevronDown,
  HiChevronRight,
  HiOutlineFolderOpen,
  HiOutlineFolderPlus,
  HiPlus,
} from "react-icons/hi2";
import styled from "styled-components";

import { useCurrentUserContext } from "@/contexts/CurrentUserContext";
import AddCategoryProduct from "@/features/alternatives/AddCategoryProduct";
import {
  FoodProductList,
  MissingCatalogList,
  VegandexProductList,
} from "@/features/alternatives/CategoryProductList";
import CreateProductCategoryForm from "@/features/product-categories/CreateProductCategoryForm";
import { productCategoriesKeys } from "@/features/product-categories/queryKeyFactory";
import { getProductCategories } from "@/services/apiProductCategories";
import ButtonIcon from "@/ui/ButtonIcon";
import ButtonText from "@/ui/ButtonText";
import Heading from "@/ui/Heading";
import Modal from "@/ui/Modal";
import Radios from "@/ui/Radios";
import Row from "@/ui/Row";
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

const VIEWS = [
  { value: "tree", label: "Par catégorie", color: "green" },
  { value: "any", label: "À compléter", color: "yellow" },
  { value: "bio", label: "Bio à renseigner", color: "yellow" },
  { value: "retail_chains", label: "Enseignes à renseigner", color: "yellow" },
];

function CategoryBranch({ category, categories, childrenByParent, canEdit }) {
  const [open, setOpen] = useState(false);
  const children = childrenByParent.get(category.id);
  return (
    <li>
      <BranchHeader>
        <Toggle aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <HiChevronDown /> : <HiChevronRight />} {category.name}
        </Toggle>
        {canEdit && (
          <Modal>
            <Modal.Open opens="add-product">
              <ButtonIcon
                type="button"
                aria-label={`Ajouter un produit à ${category.name}`}
                title="Ajouter un produit"
              >
                <HiPlus aria-hidden="true" />
              </ButtonIcon>
            </Modal.Open>
            <Modal.Window name="add-product">
              <AddCategoryProduct category={category} categories={categories} />
            </Modal.Window>
            <Modal.Open opens="add-category">
              <ButtonIcon
                type="button"
                aria-label={`Ajouter une sous-catégorie à ${category.name}`}
                title="Ajouter une sous-catégorie"
              >
                <HiOutlineFolderPlus aria-hidden="true" />
              </ButtonIcon>
            </Modal.Open>
            <Modal.Window name="add-category">
              <CreateProductCategoryForm
                parent={category}
                onCreated={() => setOpen(true)}
              />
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
          <FoodProductList
            category={category}
            categories={categories}
            canEdit={canEdit}
            showHeading={Boolean(children)}
          />
          <VegandexProductList
            category={category}
            includeUnpublished={canEdit}
          />
        </Contents>
      )}
    </li>
  );
}

export default function Alternatives() {
  const { hasAccess } = useCurrentUserContext();
  const canEdit = hasAccess("contributor");
  const [view, setView] = useState("tree");
  const {
    data: categories,
    isPending,
    isError,
    refetch,
  } = useQuery({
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
      <Row type="horizontal">
        <Heading as="h1">
          <HiOutlineFolderOpen /> Alternatives
        </Heading>
        <Radios id="alternatives-view" defaultValue={view} onChange={setView}>
          {VIEWS.map(({ value, label, color }) => (
            <Radios.RadioButton key={value} value={value} color={color}>
              {label}
            </Radios.RadioButton>
          ))}
        </Radios>
      </Row>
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
      ) : view !== "tree" ? (
        <MissingCatalogList
          missing={view}
          categories={categories}
          canEdit={canEdit}
        />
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
