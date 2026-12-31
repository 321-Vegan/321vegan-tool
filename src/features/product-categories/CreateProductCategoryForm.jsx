import { useController, useForm } from "react-hook-form";
import { useCreateProductCategory } from "./useCreateProductCategory";
import { categoryPath } from "./categoryPath";
import CategoryPublicationField from "./CategoryPublicationField";
import { getProductCategoriesForSelect } from "@/services/apiProductCategories";

import Button from "@/ui/Button";
import Form from "@/ui/Form";
import FormRow from "@/ui/FormRow";
import Input from "@/ui/Input";
import Select from "@/ui/Select";
import ImageUploader from "@/ui/ImageUploader";

function CreateProductCategoryForm({
  parent,
  onCreated,
  onCloseModal,
  onCreateOption,
}) {
  const { isCreating, createProductCategory } = useCreateProductCategory();
  const { register, formState, handleSubmit, reset, control } = useForm({
    defaultValues: {
      parent_category_id: parent?.id ?? null,
      name: null,
      image: null,
      is_published: false,
    },
  });
  const { errors } = formState;

  const { field: parentField } = useController({
    name: "parent_category_id",
    control,
  });

  const { field: imageField } = useController({
    name: "image",
    control,
    rules: { required: "Une image est obligatoire." },
  });

  function onSubmit(data) {
    createProductCategory(data, {
      onSuccess: (data) => {
        reset();
        onCreated?.(data);
        onCloseModal?.();
        onCreateOption?.({ value: data.id, label: data.name });
      },
    });
  }

  return (
    <Form
      type={onCloseModal ? "modal" : "regular"}
      onSubmit={(event) => {
        event.stopPropagation();
        handleSubmit(onSubmit)(event);
      }}
    >
      <FormRow
        label="Catégorie parente"
        error={errors.parent_category_id?.message}
      >
        {parent ? (
          <Input id="category-parent" value={categoryPath(parent)} readOnly />
        ) : (
          <Select
            name="parent_category_id"
            aria-label="Catégorie parente"
            onChange={parentField.onChange}
            getOptions={getProductCategoriesForSelect}
            disabled={isCreating}
            isSearchable
            isNullable
          />
        )}
      </FormRow>

      <FormRow label="Nom" error={errors.name?.message}>
        <Input
          type="text"
          id="category-name"
          {...register("name", { required: "Ce champ est obligatoire" })}
          disabled={isCreating}
          maxLength={255}
          required
        />
      </FormRow>

      <FormRow label="Image" error={errors.image?.message}>
        <ImageUploader
          id="category-image"
          onUpload={imageField.onChange}
          disabled={isCreating}
          required={!imageField.value}
        />
      </FormRow>

      <CategoryPublicationField
        control={control}
        disabled={isCreating}
        hasParent={parentField.value != null}
      />

      <FormRow>
        <Button
          $variation="secondary"
          type="reset"
          onClick={() => onCloseModal?.()}
          disabled={isCreating}
        >
          Annuler
        </Button>
        <Button type="submit" disabled={isCreating}>
          Créer
        </Button>
      </FormRow>
    </Form>
  );
}

export default CreateProductCategoryForm;
