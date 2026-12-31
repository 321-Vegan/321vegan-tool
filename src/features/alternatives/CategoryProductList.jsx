import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";

import { categoryPath } from "@/features/product-categories/categoryPath";
import { interestingProductsKeys } from "@/features/interesting-products/queryKeyFactory";
import { productsKeys } from "@/features/products/queryKeyFactory";
import { getSearchInterestingProducts } from "@/services/apiInterestingProducts";
import { getSearchProducts } from "@/services/apiProducts";
import CatalogTags from "./CatalogTags";
import ProductCategoryActions from "./ProductCategoryActions";
import ButtonText from "@/ui/ButtonText";
import ImageDetail from "@/ui/ImageDetail";
import { S3_STORAGE_URL } from "@/utils/constants";

const List = styled.ul`
  border-top: 1px solid var(--color-grey-200);
  & li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 1rem;
    padding: 1rem 0;
    border-bottom: 1px solid var(--color-grey-200);
  }
  & small {
    display: block;
    color: var(--color-grey-500);
  }
`;

const Pager = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1.2rem;
  margin-top: 0.8rem;
`;

const ProductSummary = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const size = 10;
const sortBy = "id-asc";

export function FoodProductList({
  category,
  categories,
  canEdit,
  showHeading,
}) {
  const filters = [
    { field: "product_type", value: "FOOD" },
    { field: "category_id", value: category.id },
    // Other products can have a category too, without being alternatives
    { field: "status", value: "VEGAN" },
  ];
  const title = `Produits de ${category.name}`;
  return (
    <CategoryProductList
      title={title}
      heading={showHeading && title}
      filters={filters}
      queryKeys={productsKeys}
      search={getSearchProducts}
      imageBaseUrl={S3_STORAGE_URL}
      destinations={canEdit ? categories : null}
      showCatalog
    />
  );
}

// The alternatives of every category with something to fill in: "bio",
// "retail_chains" or "any" (one of them, or the photo).
export function MissingCatalogList({ missing, categories, canEdit }) {
  return (
    <CategoryProductList
      key={missing}
      title="Produits à compléter"
      filters={[{ field: "catalog_missing", value: missing }]}
      queryKeys={productsKeys}
      search={getSearchProducts}
      imageBaseUrl={S3_STORAGE_URL}
      destinations={canEdit ? categories : null}
      categories={categories}
      empty="Rien à compléter ici. 💚"
      showCatalog
    />
  );
}

export function VegandexProductList({ category, includeUnpublished }) {
  const filters = [{ field: "category_id", value: category.id }];
  if (includeUnpublished) {
    filters.push({ field: "include_unpublished", value: true });
  }
  return (
    <CategoryProductList
      title={`Vegandex · ${category.name}`}
      heading="Vegandex"
      filters={filters}
      queryKeys={interestingProductsKeys}
      search={getSearchInterestingProducts}
    />
  );
}

function CategoryProductList({
  title,
  heading,
  filters,
  queryKeys,
  search,
  imageBaseUrl,
  destinations,
  showCatalog = false,
  // To show the category of each product
  categories,
  empty = null,
}) {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: queryKeys.list(filters, sortBy, page, size),
    queryFn: () => search({ filters, sortBy, page, size }),
  });
  const categoriesById =
    categories && new Map(categories.map((item) => [item.id, item]));
  const pages = data && Math.max(1, Math.ceil(data.count / size));

  // A move or removal can empty the last page while this branch is open.
  useEffect(() => {
    if (pages && page > pages) setPage(pages);
  }, [page, pages]);

  if (isError)
    return (
      <p role="alert">
        {title} · Chargement impossible.{" "}
        <ButtonText onClick={() => refetch()}>Réessayer</ButtonText>
      </p>
    );
  if (isPending || page > pages)
    return <p role="status">{title} · Chargement…</p>;
  if (!data.count) return empty && <p>{empty}</p>;

  return (
    <section aria-label={title}>
      {heading && <h3>{heading}</h3>}
      <List>
        {data.data.map((product) => (
          <li key={product.id}>
            <ProductSummary>
              <ImageDetail
                path={product.featured_photo || product.image}
                previewBaseUrl={imageBaseUrl}
                alt=""
              />
              <div>
                <strong>{product.name || "Produit sans nom"}</strong>
                <small>
                  {[product.brand_name || product.brand?.name, product.ean]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
                {categoriesById?.has(product.category_id) && (
                  <small>
                    {categoryPath(categoriesById.get(product.category_id))}
                  </small>
                )}
                {showCatalog && <CatalogTags product={product} />}
              </div>
            </ProductSummary>
            {destinations && (
              <ProductCategoryActions
                product={product}
                destinations={destinations.filter(
                  ({ id }) => id !== product.category_id,
                )}
              />
            )}
          </li>
        ))}
      </List>
      {pages > 1 && (
        <Pager>
          <ButtonText disabled={page === 1} onClick={() => setPage(page - 1)}>
            Précédent
          </ButtonText>
          <span>
            Page {page} sur {pages}
          </span>
          <ButtonText
            disabled={page === pages}
            onClick={() => setPage(page + 1)}
          >
            Suivant
          </ButtonText>
        </Pager>
      )}
    </section>
  );
}
