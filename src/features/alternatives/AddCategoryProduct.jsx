import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import styled from "styled-components";

import { categoryPath } from "@/features/product-categories/categoryPath";
import { productsKeys } from "@/features/products/queryKeyFactory";
import {
  BrandField,
  ProductEanField,
} from "@/features/products/BrandProductFields";
import { useBrandProductOptions } from "@/features/products/useBrandProductOptions";
import {
  getProductPhotoError,
  updateProduct,
  uploadProductFeaturedPhoto,
} from "@/services/apiProducts";
import { S3_STORAGE_URL } from "@/utils/constants";
import Button from "@/ui/Button";
import ButtonGroup from "@/ui/ButtonGroup";
import Form from "@/ui/Form";
import FormRow from "@/ui/FormRow";
import Heading from "@/ui/Heading";
import ImageDetail from "@/ui/ImageDetail";
import ImageUploader from "@/ui/ImageUploader";

const Dialog = styled.div`
  display: grid;
  gap: 1.2rem;
  width: min(80rem, 78vw);
  & form {
    width: 100%;
  }
  & form > div {
    grid-template-columns: minmax(12rem, 1fr) minmax(0, 2fr);
  }
  & form > p {
    margin-block: 1rem;
  }
`;

export default function AddCategoryProduct({
  category,
  categories,
  onCloseModal,
}) {
  const queryClient = useQueryClient();
  const [brandId, setBrandId] = useState(null);
  const [selectedEan, setSelectedEan] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [uploadedProduct, setUploadedProduct] = useState(null);
  const brandProducts = useBrandProductOptions(brandId, "FOOD");
  const selected =
    uploadedProduct ||
    brandProducts.data?.find((option) => option.value === selectedEan)?.product;
  const inCategory = selected?.category_id === category.id;
  const source = categories.find((item) => item.id === selected?.category_id);
  const currentPhoto = selected?.featured_photo || selected?.image;
  const photoError = getProductPhotoError(photo);
  const needsFeaturedPhoto = selected && !selected.featured_photo?.trim();
  const save = useMutation({
    mutationFn: async () => {
      let product = selected;
      if (photo) {
        product = await uploadProductFeaturedPhoto(product.id, photo);
        setUploadedProduct(product);
        setPhoto(null);
      }
      if (product.category_id !== category.id) {
        await updateProduct(product.id, { category_id: category.id });
      }
    },
    onSuccess: () => {
      toast.success(
        inCategory
          ? "Image enregistrée."
          : "Produit enregistré dans la catégorie.",
      );
      onCloseModal();
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: productsKeys.all() }),
  });
  const submitDisabled =
    save.isPending ||
    !selected ||
    Boolean(photoError) ||
    (!photo && (needsFeaturedPhoto || inCategory));

  function resetSelection(ean = null) {
    setSelectedEan(ean);
    setPhoto(null);
    setUploadedProduct(null);
    save.reset();
  }

  function submit(event) {
    event.preventDefault();
    if (!submitDisabled) save.mutate();
  }

  let action = source ? "Déplacer" : "Ajouter";
  if (inCategory) action = "Enregistrer l’image";

  return (
    <Dialog role="dialog" aria-label="Ajouter un produit">
      <Heading as="h2">Ajouter un produit</Heading>
      <p>{categoryPath(category)}</p>
      <Form type="modal" onSubmit={submit}>
        <BrandField
          brandId={brandId}
          onChange={(id) => {
            setBrandId(id);
            resetSelection();
          }}
          disabled={save.isPending}
        />
        <ProductEanField
          key={brandId}
          ean={selectedEan}
          lookup={brandProducts}
          disabled={save.isPending}
          onChange={resetSelection}
          emptyMessage="Aucun produit alimentaire pour cette marque."
        />
        <FormRow
          label="Photo principale"
          error={photoError}
          hint={
            needsFeaturedPhoto &&
            "Une photo principale est requise pour ajouter ce produit à la sous-catégorie."
          }
        >
          <div>
            <ImageUploader
              key={`${brandId}-${selectedEan}-${selected?.featured_photo ?? ""}`}
              id="alternative-image"
              disabled={save.isPending || !selected}
              onUpload={(file) => {
                save.reset();
                setPhoto(file);
              }}
              required={needsFeaturedPhoto && !photo}
            />
            {!photo && currentPhoto && (
              <ImageDetail
                path={currentPhoto}
                previewBaseUrl={S3_STORAGE_URL}
                alt="Image du produit"
                size={8}
              />
            )}
          </div>
        </FormRow>
        {inCategory && <p>Déjà dans cette catégorie.</p>}
        {source && !inCategory && (
          <p>Catégorie actuelle · {categoryPath(source)}</p>
        )}
        {save.isError && (
          <p role="alert">
            {uploadedProduct && !photo && "La photo principale est enregistrée. "}
            {save.error.message}
          </p>
        )}
        <FormRow>
          <ButtonGroup $variation="end" $wrap="wrap">
            <Button
              type="button"
              $variation="secondary"
              disabled={save.isPending}
              onClick={onCloseModal}
            >
              Fermer
            </Button>
            <Button type="submit" disabled={submitDisabled}>
              {action}
            </Button>
          </ButtonGroup>
        </FormRow>
      </Form>
    </Dialog>
  );
}
