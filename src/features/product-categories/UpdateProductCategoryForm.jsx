import { useController, useForm } from "react-hook-form";

import { getProductCategoriesForSelect } from "@/services/apiProductCategories";
import { useUpdateProductCategory } from "./useUpdateProductCategory";
import CategoryPublicationField from "./CategoryPublicationField";

import Button from "@/ui/Button";
import Form from "@/ui/Form";
import FormRow from "@/ui/FormRow";
import Input from "@/ui/Input";
import Select from "@/ui/Select";
import ImageUploader from "@/ui/ImageUploader";

function UpdateProductCategoryForm({ productCategoryToUpdate, onCloseModal }) {
  const { id: updateId, ...updateValues } = productCategoryToUpdate;
  const { register, formState, handleSubmit, reset, control } = useForm({
    defaultValues: {
      ...updateValues,
      parent_category_id:
        updateValues.parent_category_id ?? updateValues.parent?.id ?? null,
      is_published: updateValues.is_published ?? false,
    },
  });
  const { errors, dirtyFields } = formState;

  const { field: parentField } = useController({
    name: "parent_category_id",
    control,
  });

  const { field: imageField } = useController({
    name: "image",
    control,
    defaultValue: productCategoryToUpdate.image || null,
    rules: { required: "Une image est obligatoire." },
  });
  const { isUpdating, updateProductCategory } = useUpdateProductCategory(
    imageField.onChange,
  );

  function onSubmit(data) {
    const changes = Object.fromEntries(
      ["name", "parent_category_id", "is_published"]
        .filter((key) => dirtyFields[key])
        .map((key) => [key, data[key]]),
    );
    updateProductCategory(
      { changes, image: data.image, id: updateId },
      {
        onSuccess: () => {
          reset();
          onCloseModal?.();
        },
      },
    );
  }

  return (
    <Form
      onSubmit={handleSubmit(onSubmit)}
      type={onCloseModal ? "modal" : "regular"}
    >
      <FormRow
        label="Catégorie parente"
        error={errors.parent_category_id?.message}
      >
        <Select
          name="parent_category_id"
          onChange={parentField.onChange}
          getOptions={getProductCategoriesForSelect}
          defaultValue={[parentField.value]}
          defaultOptions={
            productCategoryToUpdate.parent
              ? [
                  {
                    value: productCategoryToUpdate.parent.id,
                    label: productCategoryToUpdate.parent.name,
                  },
                ]
              : []
          }
          disabled={isUpdating}
          isSearchable={true}
          isNullable={true}
        />
      </FormRow>

      <FormRow label="Nom" error={errors.name?.message} htmlFor="name">
        <Input
          type="text"
          id="name"
          {...register("name", { required: "Ce champ est obligatoire" })}
          disabled={isUpdating}
          required
        />
      </FormRow>

      <FormRow label="Image" error={errors.image?.message}>
        <ImageUploader
          id="image"
          onUpload={imageField.onChange}
          disabled={isUpdating}
          defaultValue={
            typeof imageField.value === "string" ? imageField.value : null
          }
          required={!imageField.value}
        />
      </FormRow>

      <CategoryPublicationField
        control={control}
        disabled={isUpdating}
        hasParent={parentField.value != null}
      />

      <FormRow>
        <Button
          $variation="secondary"
          type="reset"
          onClick={() => onCloseModal?.()}
          disabled={isUpdating}
        >
          Annuler
        </Button>
        <Button disabled={isUpdating}>Modifier</Button>
      </FormRow>
    </Form>
  );
}

export default UpdateProductCategoryForm;
