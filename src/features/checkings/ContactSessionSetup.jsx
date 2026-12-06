import { PRODUCT_TYPES } from "@/utils/constants";

import SessionSetup from "@/ui/SessionSetup";
import Tag from "@/ui/Tag";

import styled from "styled-components";

import {
  CONTACT_OPTIONS,
  SESSION_PAGE_SIZE,
  useContactOptionCounts,
  useTypeOptionCounts,
} from "./useContactSessionProducts";

const CriteriaList = styled.ul`
  list-style-type: circle;
  padding-left: 4.2rem;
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
}) {
  const contactCounts = useContactOptionCounts(types, contacts);
  const typeCounts = useTypeOptionCounts(contacts);

  return (
    <SessionSetup
      title="Session de contact des marques"
      count={contactCounts.selected}
      label="produit"
      countLabel="à contacter"
      actionLabel="Commencer la session"
      onStart={onStart}
      disabled={isPending}
    >
      {/* A list cannot be inside a <p>: one block for the whole presentation */}
      <div>
        <p>
          Choisissez les produits <b>à contacter</b> selon :
        </p>
        <CriteriaList>
          <li>
            les <b>contacts</b> disponibles
          </li>
          <li>
            leur <b>type</b>
          </li>
        </CriteriaList>
        <p>
          Les produits seront présentés un par un ({SESSION_PAGE_SIZE} par
          session). <br />
          Si rien n'est sélectionné dans un groupe, tout le groupe est inclus
          dans la session. <br />
          <br />
          Merci pour votre contribution ! 💚
        </p>
      </div>

      <SessionSetup.Group title="Contact de la marque">
        {Object.entries(CONTACT_OPTIONS).map(([key, label]) => (
          <SessionSetup.Option
            key={key}
            name={`contact-${key}`}
            checked={contacts.includes(key)}
            onToggle={() => onToggleContact(key)}
            count={contactCounts[key]}
          >
            {label}
          </SessionSetup.Option>
        ))}
      </SessionSetup.Group>

      <SessionSetup.Group title="Type de produit">
        {Object.entries(PRODUCT_TYPES).map(([key, { color, label }]) => (
          <SessionSetup.Option
            key={key}
            name={`type-${key}`}
            checked={types.includes(key)}
            onToggle={() => onToggleType(key)}
            count={typeCounts[key] || 0}
          >
            <Tag type={color}>{label}</Tag>
          </SessionSetup.Option>
        ))}
      </SessionSetup.Group>
    </SessionSetup>
  );
}

export default ContactSessionSetup;
