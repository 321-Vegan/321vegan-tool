import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getBrandsForSelect } from "@/services/apiBrands";
import { useMergeBrand } from "./useMergeBrand";

import Admonition from "@/ui/Admonition";
import Button from "@/ui/Button";
import Form from "@/ui/Form";
import FormRow from "@/ui/FormRow";
import Radios from "@/ui/Radios";
import Select from "@/ui/Select";
import Spinner from "@/ui/Spinner";

function MergeBrandForm({ brand, onCloseModal }) {
  const navigate = useNavigate();
  const { isMerging, mergeBrand } = useMergeBrand();
  const [otherId, setOtherId] = useState(null);
  const [keepCurrent, setKeepCurrent] = useState(true);
  // Names of the brands found: the select only gives back the chosen id
  const names = useRef(new Map());

  async function getOtherBrands(search) {
    const { data } = await getBrandsForSelect(search);
    data.forEach(({ value, label }) => names.current.set(value, label));
    return { data: data.filter(({ value }) => value !== brand.id) };
  }

  const other = otherId
    ? { id: otherId, name: names.current.get(otherId) }
    : null;
  const [kept, merged] = keepCurrent ? [brand, other] : [other, brand];

  function onSubmit(e) {
    e.preventDefault();
    if (!other) return;
    mergeBrand(
      { id: kept.id, sourceId: merged.id },
      {
        onSuccess: () => {
          onCloseModal?.();
          // This brand no longer exists: go to the one it was merged into
          if (!keepCurrent) navigate(`/brands/${kept.id}`, { replace: true });
        },
      },
    );
  }

  if (isMerging) return <Spinner />;

  return (
    <Form onSubmit={onSubmit} type={onCloseModal ? "modal" : "regular"}>
      <FormRow label="Fusionner avec">
        <Select
          name="other_brand_id"
          onChange={setOtherId}
          getOptions={getOtherBrands}
          placeHolder="Rechercher une marque"
          isSearchable={true}
          isNullable={true}
        />
      </FormRow>

      {other && (
        <>
          {/* Ids, not names: the buttons are uppercase, and duplicates often
              differ only by their case */}
          <FormRow label="Marque gardée">
            <Radios
              id="kept_brand"
              defaultValue={keepCurrent ? "current" : "other"}
              onChange={(value) => setKeepCurrent(value === "current")}
            >
              <Radios.RadioButton value="current">
                Cette marque (#{brand.id})
              </Radios.RadioButton>
              <Radios.RadioButton value="other">
                L&apos;autre (#{other.id})
              </Radios.RadioButton>
            </Radios>
          </FormRow>

          <Admonition variation="warning">
            <strong>{merged.name}</strong> (#{merged.id}) sera supprimée : ses
            produits, produits intéressants, scores éthiques et marques filles
            passeront sur <strong>{kept.name}</strong> (#{kept.id}). Celle-ci
            garde son nom et récupère les informations qui lui manquent
            (e-mail, formulaire de contact, logo, informations générales,
            maison mère). Cette action est irréversible.
          </Admonition>
        </>
      )}

      <FormRow>
        <Button
          $variation="secondary"
          type="reset"
          onClick={() => onCloseModal?.()}
        >
          Annuler
        </Button>
        <Button $variation="danger" disabled={!other}>
          Fusionner
        </Button>
      </FormRow>
    </Form>
  );
}

export default MergeBrandForm;
