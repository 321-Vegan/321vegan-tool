import Select from "@/ui/Select";
import RetailChainForm from "./RetailChainForm";
import { useRetailChains } from "./useRetailChains";

// One chain (value: id or null) or several with `isMulti` (value: ids).
function RetailChainSelect({ value, onChange, disabled, isMulti = false }) {
  const { isPending, retailChains } = useRetailChains();
  const options = retailChains.map(({ id, name }) => ({
    value: id,
    label: name,
  }));
  // A chain just created may not be in the list yet
  const toOption = (id) =>
    options.find((option) => option.value === id) ?? {
      value: id,
      label: `Enseigne #${id}`,
    };

  let selection = null;
  if (isMulti) selection = value.map(toOption);
  else if (value != null) selection = toOption(value);

  return (
    <Select
      name="retail_chains"
      aria-label={isMulti ? "Enseignes" : "Enseigne"}
      options={options}
      selection={selection}
      onChange={onChange}
      createComponent={<RetailChainForm />}
      placeHolder={isPending ? "Chargement…" : "Sélectionnez"}
      disabled={disabled || isPending}
      isMulti={isMulti}
      isSearchable
      isNullable
    />
  );
}

export default RetailChainSelect;
