import { Link } from "react-router-dom";

import { formatDate } from "@/utils/helpers";
import Admonition from "@/ui/Admonition";

// Deleted places can't be opened anymore: their name, date and refusal
// reason only. The contacted ones open in a new tab, so that the current
// page (and its lock) is kept.
function SameAddressWarnings({ deleted, contacted }) {
  return (
    <>
      {deleted.length > 0 && (
        <Admonition variation="warning" icon="warning">
          {deleted.length > 1
            ? "Lieux supprimés à la même adresse :"
            : "Lieu supprimé à la même adresse :"}{" "}
          {deleted.map((other, i) => (
            <span key={other.id}>
              {i > 0 && ", "}
              <strong>{other.name}</strong> (
              {other.is_rejected ? "refusé" : "supprimé"}
              {other.date_deleted &&
                ` le ${formatDate(other.date_deleted, "dd/MM/yyyy")}`}
              {other.rejection_reason && ` : ${other.rejection_reason}`})
            </span>
          ))}
        </Admonition>
      )}
      {contacted.length > 0 && (
        <Admonition variation="warning" icon="warning">
          {contacted.length > 1
            ? "Lieux en cours de contact à la même adresse :"
            : "Lieu en cours de contact à la même adresse :"}{" "}
          {contacted.map((other, i) => (
            <span key={other.id}>
              {i > 0 && ", "}
              <Link
                to={`/restaurants/${other.id}`}
                target="_blank"
                rel="noreferrer"
                title={other.validation_issue || undefined}
              >
                <strong>{other.name}</strong>
              </Link>
            </span>
          ))}
        </Admonition>
      )}
    </>
  );
}

export default SameAddressWarnings;
