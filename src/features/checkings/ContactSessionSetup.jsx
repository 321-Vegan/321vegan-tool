import { PRODUCT_TYPES } from "@/utils/constants";

import Button from "@/ui/Button";
import Checkbox from "@/ui/Checkbox";
import Heading from "@/ui/Heading";
import Tag from "@/ui/Tag";

import styled from "styled-components";

import {
  CONTACT_OPTIONS,
  useContactOptionCounts,
  useSessionFilteredCount,
  useTypeOptionCounts,
} from "./useContactSessionProducts";

const SetupContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2.4rem;
  padding: 2.4rem;
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const FilterGroupTitle = styled.h3`
  font-size: 1.6rem;
  font-weight: 600;
`;

const FilterList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const FilterItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1.2rem;
`;

const CountText = styled.p`
  font-size: 1.4rem;
  color: var(--color-grey-500);
`;

// Session setup for contacting brands: pick whether the brand has a contact
// channel (mail or form) and which product types to include.
// Each category shows its real total, and each group's counts follow the
// other group's selection. If nothing is selected in a group, everything in
// that group is included.
function ContactSessionSetup({
  onStart,
  isPending,
  contacts,
  types,
  onToggleContact,
  onToggleType,
  title = "Session de contact des marques",
  actionLabel = "Commencer la session",
  countLabel = "à contacter",
}) {
  const contactCounts = useContactOptionCounts(types);
  const typeCounts = useTypeOptionCounts(contacts);

  const filteredCount = useSessionFilteredCount(contacts, types);

  return (
    <SetupContainer>
      <Heading as="h2">{title}</Heading>
      <p>
        Sélectionnez les marques et les types de produits que vous souhaitez
        contacter. Les produits seront présentés un par un (20 maximum par
        session). <br />
        Si rien n'est sélectionné dans un groupe, tout le groupe est inclus
        dans la session. <br />
        Merci pour votre contribution ! 💚
      </p>

      <FilterGroup>
        <FilterGroupTitle>Contact de la marque</FilterGroupTitle>
        <FilterList>
          {Object.entries(CONTACT_OPTIONS).map(([key, label]) => {
            const count = contactCounts?.[key] || 0;
            return (
              <FilterItem key={key}>
                <Checkbox
                  name={`contact-${key}`}
                  checked={contacts.includes(key)}
                  onChange={() => onToggleContact(key)}
                  disabled={count <= 0}
                >
                  {label}
                  <CountText>({count})</CountText>
                </Checkbox>
              </FilterItem>
            );
          })}
        </FilterList>
      </FilterGroup>

      <FilterGroup>
        <FilterGroupTitle>Type de produit</FilterGroupTitle>
        <FilterList>
          {Object.entries(PRODUCT_TYPES).map(([key, { color, label }]) => {
            const count = typeCounts?.[key] || 0;
            return (
              <FilterItem key={key}>
                <Checkbox
                  name={`type-${key}`}
                  checked={types.includes(key)}
                  onChange={() => onToggleType(key)}
                  disabled={count <= 0}
                >
                  <Tag type={color}>{label}</Tag>
                  <CountText>({count})</CountText>
                </Checkbox>
              </FilterItem>
            );
          })}
        </FilterList>
      </FilterGroup>

      <CountText>
        {filteredCount} produit{filteredCount !== 1 ? "s" : ""} {countLabel}
      </CountText>

      <Button
        onClick={() => onStart()}
        disabled={filteredCount === 0 || isPending}
      >
        {actionLabel}
      </Button>
    </SetupContainer>
  );
}

export default ContactSessionSetup;
