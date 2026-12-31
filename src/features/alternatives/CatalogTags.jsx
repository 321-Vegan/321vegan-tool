import styled from "styled-components";

import { PRODUCT_STATES, PRODUCT_STATUSES } from "@/utils/constants";
import Tag from "@/ui/Tag";

const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.4rem;
`;

// What is known about an alternative, and what is still to fill in.
function CatalogTags({ product }) {
  const { status, state, featured_photo, is_bio, retail_chains, brand } =
    product;
  return (
    <Tags>
      {status !== "VEGAN" && PRODUCT_STATUSES[status] && (
        <Tag type={PRODUCT_STATUSES[status].color}>
          {PRODUCT_STATUSES[status].label}
        </Tag>
      )}
      {state !== "PUBLISHED" && PRODUCT_STATES[state] && (
        <Tag type={PRODUCT_STATES[state].color}>
          {PRODUCT_STATES[state].label}
        </Tag>
      )}
      {brand?.boycott && <Tag type="red">Boycott</Tag>}
      {!featured_photo?.trim() && <Tag type="orange">Photo à ajouter</Tag>}
      {is_bio == null ? (
        <Tag type="orange">Bio à renseigner</Tag>
      ) : (
        <Tag type={is_bio ? "green" : "silver"}>
          {is_bio ? "Bio" : "Non bio"}
        </Tag>
      )}
      {retail_chains?.length ? (
        retail_chains.map(({ id, name }) => (
          <Tag key={id} type="silver">
            {name}
          </Tag>
        ))
      ) : (
        <Tag type="orange">Enseignes à renseigner</Tag>
      )}
    </Tags>
  );
}

export default CatalogTags;
