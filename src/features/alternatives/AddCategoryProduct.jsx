import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import styled from "styled-components";

import { categoryPath } from "@/features/product-categories/categoryPath";
import { productsKeys } from "@/features/products/queryKeyFactory";
import {
  getProductPhotoError,
  updateProduct,
  uploadProductFeaturedPhoto,
} from "@/services/apiProducts";
import { PRODUCT_STATUSES, S3_STORAGE_URL } from "@/utils/constants";
import Button from "@/ui/Button";
import ButtonGroup from "@/ui/ButtonGroup";
import Form from "@/ui/Form";
import FormRow from "@/ui/FormRow";
import Heading from "@/ui/Heading";
import ImageDetail from "@/ui/ImageDetail";
import ImageUploader from "@/ui/ImageUploader";
import Select from "@/ui/Select";
import CatalogFields from "./CatalogFields";
import CreateMissingProduct from "./CreateMissingProduct";
import { catalogChanges, catalogValues } from "./catalogValues";
import { findProducts, toProductOption } from "./findProducts";
import { hasBackground, PHOTO_PREVIEW_BACKGROUND } from "./photoBackground";

const Dialog = styled.div`
  display: grid;
  align-content: start;
  gap: 1.2rem;
  width: min(80rem, 78vw);
  /* Room for the search results, cut at the edge of the window otherwise */
  min-height: 34rem;
  & form {
    width: 100%;
    /* The lists open past the last field: the window scrolls to them */
    overflow: visible;
  }
  & form > div,
  & > div {
    grid-template-columns: minmax(12rem, 1fr) minmax(0, 2fr);
  }
  & form > p {
    margin-block: 1rem;
  }
`;

const Warning = styled.p`
  margin-top: 0.8rem;
  font-weight: 600;
  color: var(--color-yellow-800);
`;

export default function AddCategoryProduct({
  category,
  categories,
  onCloseModal,
}) {
  const queryClient = useQueryClient();
  // The option picked in the search: a product, or a barcode to create
  const [option, setOption] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [photoHasBackground, setPhotoHasBackground] = useState(false);
  const latestPhoto = useRef(null);
  const [uploadedProduct, setUploadedProduct] = useState(null);
  // Edited label and chains, null until one is changed
  const [edits, setEdits] = useState(null);
  const selected = uploadedProduct || option?.product;
  const inCategory = selected?.category_id === category.id;
  const values = edits ?? catalogValues(selected);
  const changes = selected ? catalogChanges(selected, values) : {};
  if (selected && !inCategory) changes.category_id = category.id;
  const hasChanges = Object.keys(changes).length > 0;
  const notVegan = selected && !inCategory && selected.status !== "VEGAN";
  const notFood = selected && selected.product_type !== "FOOD";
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
      if (hasChanges) await updateProduct(product.id, changes);
    },
    onSuccess: () => {
      toast.success(
        inCategory
          ? "Produit mis à jour."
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
    notVegan ||
    notFood ||
    Boolean(photoError) ||
    (!photo && !hasChanges) ||
    (!photo && !inCategory && needsFeaturedPhoto);

  function choosePhoto(file) {
    save.reset();
    setPhoto(file);
    setPhotoHasBackground(false);
    latestPhoto.current = file;
    if (!file) return;
    hasBackground(file).then(
      (result) => {
        if (latestPhoto.current === file) setPhotoHasBackground(result);
      },
      // Unreadable here: the API checks it when it is sent
      () => {},
    );
  }

  function selectOption(newOption) {
    setOption(newOption);
    choosePhoto(null);
    setUploadedProduct(null);
    setEdits(null);
  }

  function submit(event) {
    event.preventDefault();
    if (!submitDisabled) save.mutate();
  }

  let action = source ? "Déplacer" : "Ajouter";
  if (inCategory) action = "Enregistrer";

  return (
    <Dialog role="dialog" aria-label="Ajouter un produit">
      <Heading as="h2">Ajouter un produit</Heading>
      <p>{categoryPath(category)}</p>
      <FormRow
        label="Produit"
        hint="Code-barres, ou mots du nom et de la marque."
      >
        <Select
          name="alternative-product"
          aria-label="Produit"
          getOptions={findProducts}
          selection={option}
          onChange={(_, newOption) => selectOption(newOption)}
          placeHolder="Rechercher un produit"
          disabled={save.isPending}
        />
      </FormRow>
      {option?.createEan && (
        <CreateMissingProduct
          key={option.createEan}
          ean={option.createEan}
          onCreated={(product) => selectOption(toProductOption(product))}
        />
      )}
      {selected && (
        <Form type="modal" onSubmit={submit}>
          <FormRow
            label="Photo principale"
            error={photoError}
            hint={
              needsFeaturedPhoto &&
              "Une photo principale est requise pour ajouter ce produit à la catégorie."
            }
          >
            <div>
              <ImageUploader
                key={`${selected.id}-${selected.featured_photo ?? ""}`}
                id="alternative-image"
                disabled={save.isPending}
                onUpload={choosePhoto}
                previewBackground={PHOTO_PREVIEW_BACKGROUND}
                required={needsFeaturedPhoto && !photo}
              />
              {photoHasBackground && (
                <Warning role="alert">
                  Cette image n&apos;a pas de fond transparent. Il faut une
                  photo détourée, en PNG ou en WebP.
                </Warning>
              )}
              {!photo && currentPhoto && (
                <ImageDetail
                  path={currentPhoto}
                  previewBaseUrl={S3_STORAGE_URL}
                  alt="Image du produit"
                  size={8}
                  background={PHOTO_PREVIEW_BACKGROUND}
                />
              )}
            </div>
          </FormRow>
          <CatalogFields
            ean={selected.ean}
            values={values}
            onChange={setEdits}
            disabled={save.isPending}
          />
          {notVegan && (
            <p role="alert">
              Ce produit a le statut « {PRODUCT_STATUSES[selected.status].label}{" "}
              ». Seul un produit vegan peut être ajouté aux alternatives.
            </p>
          )}
          {notFood && (
            <p role="alert">
              Ce produit n&apos;est pas un produit alimentaire.
            </p>
          )}
          {inCategory && <p>Déjà dans cette catégorie.</p>}
          {source && !inCategory && (
            <p>Catégorie actuelle · {categoryPath(source)}</p>
          )}
          {save.isError && (
            <p role="alert">
              {uploadedProduct &&
                !photo &&
                "La photo principale est enregistrée. "}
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
      )}
    </Dialog>
  );
}
