import { useController } from "react-hook-form";
import {
  BrandField,
  ProductEanField,
} from "@/features/products/BrandProductFields";
import { useBrandProductOptions } from "@/features/products/useBrandProductOptions";
import FormRow from "@/ui/FormRow";
import Select from "@/ui/Select";

export default function InterestingProductBarcodeFields({
  control,
  initialProduct,
  disabled,
}) {
  const { field: brand, fieldState: brandState } = useController({
    control,
    name: "brand_id",
    defaultValue: null,
    rules: { required: "Ce champ est obligatoire" },
  });
  const { field: ean, fieldState: eanState } = useController({
    control,
    name: "ean",
    defaultValue: null,
    rules: { required: "Ce champ est obligatoire" },
  });
  const { field: alternates } = useController({
    control,
    name: "alternative_products",
    defaultValue: [],
  });

  const lookup = useBrandProductOptions(brand.value);
  const alternateOptions = new Map();
  for (const { label, value, product } of lookup.data ?? []) {
    alternateOptions.set(product.id, {
      label,
      value: product.id,
      disabled: value === ean.value,
    });
  }
  // Keep linked products visible while loading and if their brand has changed.
  for (const product of initialProduct?.alternative_products ?? []) {
    if (
      product &&
      !alternateOptions.has(product.id) &&
      alternates.value.includes(product.id)
    ) {
      alternateOptions.set(product.id, {
        value: product.id,
        label: `${product.name || "Produit sans nom"} (${product.ean})`,
        disabled: product.ean === ean.value,
      });
    }
  }

  function changeBrand(id) {
    brand.onChange(id);
    ean.onChange(null);
    alternates.onChange([]);
  }

  function changePrimaryEan(value) {
    ean.onChange(value);
    const primary = lookup.data?.find((option) => option.value === value);
    if (primary) {
      alternates.onChange(
        alternates.value.filter((id) => id !== primary.product.id),
      );
    }
  }

  return (
    <>
      <BrandField
        brandId={brand.value}
        initialBrand={
          initialProduct?.brand_id
            ? {
                value: initialProduct.brand_id,
                label:
                  initialProduct.brand_name ||
                  initialProduct.brand?.name ||
                  String(initialProduct.brand_id),
              }
            : undefined
        }
        onChange={changeBrand}
        disabled={disabled}
        error={brandState.error?.message}
      />
      <ProductEanField
        key={brand.value}
        label="Code-barres (EAN) principal"
        ean={ean.value}
        lookup={lookup}
        onChange={changePrimaryEan}
        disabled={disabled}
        error={eanState.error?.message}
      />
      <FormRow label="Code-barres (EAN) alternatifs">
        <Select
          key={brand.value}
          name="alternative_products"
          aria-label="Code-barres (EAN) alternatifs"
          onChange={alternates.onChange}
          options={Array.from(alternateOptions.values())}
          selection={alternates.value
            .map((id) => alternateOptions.get(id))
            .filter(Boolean)}
          disabled={disabled || !ean.value}
          isSearchable
          isNullable
          isMulti
        />
      </FormRow>
    </>
  );
}
