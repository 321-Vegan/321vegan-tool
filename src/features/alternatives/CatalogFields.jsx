import RetailChainSelect from "@/features/retail-chains/RetailChainSelect";
import FormRow from "@/ui/FormRow";
import Radios from "@/ui/Radios";
import OffSuggestion from "./OffSuggestion";

const BIO_CHOICES = [
  { key: "yes", value: true, label: "Bio", color: "green" },
  { key: "no", value: false, label: "Non bio", color: "blue" },
  { key: "unknown", value: null, label: "Ne sait pas", color: "silver" },
];

// `values`: { is_bio, retail_chain_ids }, see catalogValues.js
function CatalogFields({ ean, values, onChange, disabled }) {
  return (
    <>
      {ean && (
        <OffSuggestion
          ean={ean}
          values={values}
          onChange={onChange}
          disabled={disabled}
        />
      )}
      <FormRow label="Bio">
        <Radios
          id="is_bio"
          defaultValue={
            BIO_CHOICES.find(({ value }) => value === values.is_bio).key
          }
          onChange={(key) =>
            onChange({
              ...values,
              is_bio: BIO_CHOICES.find((choice) => choice.key === key).value,
            })
          }
        >
          {BIO_CHOICES.map(({ key, label, color }) => (
            <Radios.RadioButton
              key={key}
              value={key}
              color={color}
              disabled={disabled}
            >
              {label}
            </Radios.RadioButton>
          ))}
        </Radios>
      </FormRow>
      <FormRow label="Enseignes" hint="Où on le trouve habituellement.">
        <RetailChainSelect
          isMulti
          value={values.retail_chain_ids}
          onChange={(retail_chain_ids) =>
            onChange({ ...values, retail_chain_ids })
          }
          disabled={disabled}
        />
      </FormRow>
    </>
  );
}

export default CatalogFields;
