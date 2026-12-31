import { useQuery } from "@tanstack/react-query";
import { getProductCategoryDeletionPreview } from "@/services/apiProductCategories";
import ConfirmAction from "@/ui/ConfirmAction";
import { productCategoriesKeys } from "./queryKeyFactory";
import { useDeleteProductCategory } from "./useDeleteProductCategory";

export default function ConfirmDeleteProductCategory({ category, onCloseModal }) {
  const { id, name } = category;
  const { data, isFetching, isError } = useQuery({
    queryKey: productCategoriesKeys.deletionPreview(id),
    queryFn: () => getProductCategoryDeletionPreview(id),
    refetchOnMount: "always",
  });
  const { isDeleting, deleteProductCategory } = useDeleteProductCategory();
  const title = `Supprimer la catégorie « ${name} » ?`;

  let notice;
  if (isError) notice = "Impossible de vérifier les produits concernés. Fermez puis réessayez.";
  else if (isFetching || !data) notice = "Vérification des produits concernés…";
  else if (data.has_interesting_products)
    notice = "Des produits du Vegandex utilisent cette catégorie. Affectez-les à une autre catégorie avant de la supprimer.";

  if (notice)
    return (
      <ConfirmAction
        title={title}
        message={notice}
        btnText="Fermer"
        showCancel={false}
        onCloseModal={onCloseModal}
      />
    );

  const { affected_product_count: products, child_category_count: children } = data;
  let productMessage = "Aucun produit ne perdra sa catégorie.";
  if (products === 1) productMessage = "1 produit perdra sa catégorie. Sa fiche sera conservée.";
  if (products > 1) productMessage = `${products} produits perdront leur catégorie. Leurs fiches seront conservées.`;
  const childMessage = children === 1
    ? "Sa sous-catégorie directe deviendra une catégorie racine."
    : `Ses ${children} sous-catégories directes deviendront des catégories racines.`;

  return (
    <ConfirmAction
      title={title}
      message={<>
        {productMessage}{" "}
        {children > 0 && `${childMessage} Des éléments publiés jusqu’ici masqués par un parent pourront apparaître dans l’application. `}
        La suppression est définitive.
      </>}
      variation="delete"
      btnText="Supprimer la catégorie"
      disabled={isDeleting}
      onConfirm={() => deleteProductCategory({
        id, expectedProductCount: products, expectedChildCount: children,
      })}
      onCloseModal={onCloseModal}
    />
  );
}
