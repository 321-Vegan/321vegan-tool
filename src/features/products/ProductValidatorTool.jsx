import { useState, useCallback } from "react";

import { shuffle } from "@/utils/helpers";

import Spinner from "@/ui/Spinner";
import SessionCompleted from "@/ui/SessionCompleted";

import { useCurrentUserContext } from "@/contexts/CurrentUserContext";
import { useValidatorProducts } from "./useValidatorProducts";
import ValidatorSetup from "./ValidatorSetup";
import ValidatorProgress from "@/ui/ValidatorProgress";
import ProductRegister from "./ProductRegister";
import ProductPublisherCard from "./ProductPublisherCard";

// "validate" goes through scanned products (CREATED),
// "publish" goes through products waiting to be published (WAITING_PUBLISH, admin only).
const MODES = {
  validate: {
    state: "CREATED",
    title: "Vérification des produits scannés",
    actionLabel: "Commencer la vérification",
    countLabel: "à vérifier",
    completedTitle: "Validation terminée",
  },
  publish: {
    state: "WAITING_PUBLISH",
    title: "Publication des produits",
    actionLabel: "Commencer la publication",
    countLabel: "à publier",
    completedTitle: "Publication terminée",
  },
};

// 3 phases managed by the "phase" state : setup -> validating -> completed
function ProductValidatorTool({ mode = "validate" }) {
  const { state, title, actionLabel, countLabel, completedTitle } = MODES[mode];
  const { hasAccess } = useCurrentUserContext();
  const defaultState = hasAccess("admin") ? "PUBLISHED" : "WAITING_PUBLISH";
  const [phase, setPhase] = useState("setup");
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [productSnapshot, setProductSnapshot] = useState([]);

  const { isPending, products } = useValidatorProducts(
    selectedStatuses,
    true,
    state,
  );

  // Shuffle to reduce collision risk when multiple contributors validate at the same time
  function handleStart(statuses) {
    const filtered =
      statuses.length > 0
        ? products?.filter((p) => statuses.includes(p.status)) || []
        : products || [];

    setSelectedStatuses(statuses);
    setProductSnapshot(shuffle(filtered));
    setCurrentIndex(0);
    setPhase("validating");
  }

  const handleProductComplete = useCallback(() => {
    setCurrentIndex((prev) => {
      const next = prev + 1;
      if (next >= productSnapshot.length) {
        setPhase("completed");
        return prev;
      }
      return next;
    });
  }, [productSnapshot.length]);

  function handleSkip() {
    setCurrentIndex((prev) => {
      const next = prev + 1;
      if (next >= productSnapshot.length) {
        setPhase("completed");
        return prev;
      }
      return next;
    });
  }

  function handleQuit() {
    setPhase("setup");
    setCurrentIndex(0);
    setProductSnapshot([]);
    setSelectedStatuses([]);
  }

  function handleRestart() {
    setPhase("setup");
    setCurrentIndex(0);
    setProductSnapshot([]);
    setSelectedStatuses([]);
  }

  if (phase === "setup") {
    if (isPending) return <Spinner />;
    return (
      <ValidatorSetup
        onStart={handleStart}
        products={products}
        isPending={isPending}
        title={title}
        actionLabel={actionLabel}
        countLabel={countLabel}
      />
    );
  }

  if (phase === "completed") {
    return <SessionCompleted title={completedTitle} onBack={handleRestart} />;
  }

  const currentProduct = productSnapshot[currentIndex];

  if (!currentProduct) {
    setPhase("completed");
    return null;
  }

  return (
    <>
      <ValidatorProgress
        current={currentIndex}
        total={productSnapshot.length}
        onSkip={handleSkip}
        onQuit={handleQuit}
        label="Produit"
      />
      {mode === "publish" ? (
        <ProductPublisherCard
          key={currentProduct.ean}
          ean={currentProduct.ean}
          onClose={handleProductComplete}
          onSkip={handleSkip}
        />
      ) : (
        <ProductRegister
          key={currentProduct.ean}
          ean={currentProduct.ean}
          onClose={handleProductComplete}
          onSkip={handleSkip}
          defaultState={defaultState}
          expectedState={state}
        />
      )}
    </>
  );
}

export default ProductValidatorTool;
