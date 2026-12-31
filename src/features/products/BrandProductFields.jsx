import { getBrandsForSelect } from "@/services/apiBrands";
import ButtonText from "@/ui/ButtonText";
import FormRow from "@/ui/FormRow";
import Select from "@/ui/Select";

export function BrandField({
  brandId,
  initialBrand,
  onChange,
  disabled,
  error,
}) {
  return (
    <FormRow label="Marque" error={error}>
      <Select
        name="brand_id"
        aria-label="Marque"
        defaultValue={initialBrand ? [initialBrand.value] : []}
        defaultOptions={initialBrand ? [initialBrand] : []}
        getOptions={getBrandsForSelect}
        onChange={(id) => {
          if (id !== brandId) onChange(id);
        }}
        disabled={disabled}
        isSearchable
        required
      />
    </FormRow>
  );
}

export function ProductEanField({
  lookup,
  ean,
  onChange,
  disabled,
  error,
  label = "Code-barres (EAN)",
  emptyMessage = "Aucun produit pour cette marque.",
}) {
  const options = lookup.data ?? [];
  // A saved Vegandex barcode can outlive its catalog product.
  const selection = ean
    ? (options.find((option) => option.value === ean) ?? {
        value: ean,
        label: ean,
      })
    : ean;
  return (
    <>
      <FormRow label={label} error={error}>
        <Select
          name="ean"
          aria-label={label}
          options={options}
          selection={selection}
          onChange={onChange}
          placeHolder={lookup.isLoading ? "Chargement…" : "Sélectionnez"}
          disabled={disabled || !options.length}
          isSearchable
          required
        />
      </FormRow>
      {lookup.isError && (
        <p role="alert">
          Chargement des produits impossible.{" "}
          <ButtonText type="button" onClick={() => lookup.refetch()}>
            Réessayer
          </ButtonText>
        </p>
      )}
      {lookup.isSuccess && !options.length && <p>{emptyMessage}</p>}
    </>
  );
}
