import { useState } from "react";

import { PRODUCT_STATUSES } from "@/utils/constants";

import SessionSetup from "@/ui/SessionSetup";
import Tag from "@/ui/Tag";

// This method is used to select product's status to validate.
// It also shows the count of products for each status, and the total count of products to validate.
function ValidatorSetup({
  onStart,
  products,
  isPending,
  title = "Vérification des produits scannés",
  actionLabel = "Commencer la vérification",
  countLabel = "à vérifier",
}) {
  const [selectedStatuses, setSelectedStatuses] = useState([]);

  function handleToggle(status) {
    setSelectedStatuses((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status],
    );
  }

  const filteredCount =
    selectedStatuses.length > 0
      ? products?.filter((p) => selectedStatuses.includes(p.status)).length || 0
      : products?.length || 0;

  return (
    <SessionSetup
      title={title}
      count={filteredCount}
      label="produit"
      countLabel={countLabel}
      actionLabel={actionLabel}
      onStart={() => onStart(selectedStatuses)}
      disabled={isPending}
    >
      <p>
        Sélectionnez les statuts des produits que vous souhaitez traiter. Les
        produits seront présentés un par un. <br />
        Si aucun statut n'est sélectionné, tous les produits seront inclus dans
        la session. <br />
        Merci pour votre contribution ! 💚
      </p>

      <SessionSetup.Group>
        {Object.entries(PRODUCT_STATUSES)
          .filter(([key]) => key !== "NOT_FOUND")
          .map(([key, { color, label }]) => (
            <SessionSetup.Option
              key={key}
              name={`status-${key}`}
              checked={selectedStatuses.includes(key)}
              onToggle={() => handleToggle(key)}
              count={products?.filter((p) => p.status === key).length || 0}
            >
              <Tag type={color}>{label}</Tag>
            </SessionSetup.Option>
          ))}
      </SessionSetup.Group>
    </SessionSetup>
  );
}

export default ValidatorSetup;
