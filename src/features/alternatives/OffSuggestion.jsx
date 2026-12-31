import styled from "styled-components";

import { useRetailChains } from "@/features/retail-chains/useRetailChains";
import Button from "@/ui/Button";
import { useOffCatalog } from "./useOffProduct";

const Suggestion = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.6rem;
  padding: 1.2rem;
  font-size: 1.3rem;
  border-radius: var(--border-radius-sm);
  background-color: var(--color-grey-50);
  & a {
    font-weight: 600;
    text-decoration: underline;
  }
`;

// The organic label and the chains known by Open Food Facts, taken with one
// click. Anyone can edit them there and they are often incomplete: they
// complete the values, and never replace one already filled in.
function OffSuggestion({ ean, values, onChange, disabled }) {
  const { catalog, isLoading } = useOffCatalog(ean);
  const { retailChains } = useRetailChains();

  const link = (
    <a
      href={`https://fr.openfoodfacts.org/produit/${ean}`}
      target="_blank"
      rel="noreferrer"
    >
      Open Food Facts
    </a>
  );
  if (catalog === undefined)
    return isLoading ? <Suggestion>Open Food Facts…</Suggestion> : null;
  if (!catalog)
    return (
      <Suggestion>
        <span>Produit inconnu d&apos;Open Food Facts.</span>
      </Suggestion>
    );

  const { isBio, chainIds, unknownStores } = catalog;
  const names = chainIds.map(
    (id) => retailChains.find((chain) => chain.id === id)?.name ?? `#${id}`,
  );
  const newIds = chainIds.filter((id) => !values.retail_chain_ids.includes(id));
  const fillsBio = isBio && values.is_bio === null;

  return (
    <Suggestion>
      <span>
        {link} : {isBio ? "bio" : "pas de label bio indiqué"} ·{" "}
        {names.length ? names.join(", ") : "aucune enseigne reconnue"}
        {unknownStores.length > 0 &&
          ` (non reconnu : ${unknownStores.join(", ")})`}
      </span>
      {(fillsBio || newIds.length > 0) && (
        <Button
          type="button"
          $variation="secondary"
          $size="small"
          disabled={disabled}
          onClick={() =>
            onChange({
              is_bio: fillsBio ? true : values.is_bio,
              retail_chain_ids: [...values.retail_chain_ids, ...newIds],
            })
          }
        >
          Reprendre
        </Button>
      )}
    </Suggestion>
  );
}

export default OffSuggestion;
