import { useState, useCallback, useEffect } from "react";

import { shuffle } from "@/utils/helpers";

import Spinner from "@/ui/Spinner";
import SessionCompleted from "@/ui/SessionCompleted";
import ValidatorProgress from "@/ui/ValidatorProgress";

import {
  SESSION_PAGE_SIZE,
  buildSessionFilters,
  useContactSessionProducts,
} from "./useContactSessionProducts";
import ContactSessionSetup from "./ContactSessionSetup";
import ContactSessionCard from "./ContactSessionCard";

const STORAGE_KEY = "contact-session";

function toggleValue(list, value) {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

// The session lives in sessionStorage so that navigating away (e.g. to the
// brand detail page) and coming back does not lose the current session.
function loadSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const { phase, currentIndex, productSnapshot } = JSON.parse(raw);
    if (
      phase === "contacting" &&
      Array.isArray(productSnapshot) &&
      productSnapshot.length > 0
    ) {
      return { phase, currentIndex, productSnapshot };
    }
  } catch {
    // corrupted storage: start fresh
  }
  return null;
}

// 3 phases managed by the "phase" state : setup -> contacting -> completed
function ContactSessionTool() {
  const [restored] = useState(loadSession);
  const [phase, setPhase] = useState(restored?.phase || "setup");
  const [currentIndex, setCurrentIndex] = useState(restored?.currentIndex || 0);
  const [productSnapshot, setProductSnapshot] = useState(
    restored?.productSnapshot || [],
  );

  useEffect(() => {
    if (phase === "contacting") {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ phase, currentIndex, productSnapshot }),
      );
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, [phase, currentIndex, productSnapshot]);

  // Selection lives here so the session list is fetched with the active
  // filters (each selection gets its own query, so the pool is not always
  // the same 20 products).
  const [contacts, setContacts] = useState([]);
  const [types, setTypes] = useState([]);

  const { isPending, isPlaceholderData, products } = useContactSessionProducts(
    buildSessionFilters(types, contacts),
  );

  // Shuffle to reduce collision risk when multiple contributors contact brands at the same time
  // ("with contact" merges two lists, so it can hold more than a session)
  function handleStart() {
    setProductSnapshot(shuffle(products).slice(0, SESSION_PAGE_SIZE));
    setCurrentIndex(0);
    setPhase("contacting");
  }

  // Used to skip a product, and when it is contacted (or was by someone else)
  const advance = useCallback(() => {
    const next = currentIndex + 1;
    if (next >= productSnapshot.length) {
      setPhase("completed");
    } else {
      setCurrentIndex(next);
    }
  }, [currentIndex, productSnapshot.length]);

  function handleQuit() {
    setPhase("setup");
    setCurrentIndex(0);
    setProductSnapshot([]);
    setContacts([]);
    setTypes([]);
  }

  if (phase === "setup") {
    // First load only: later selections keep the previous list while loading
    if (isPending && products.length === 0) return <Spinner />;
    return (
      <ContactSessionSetup
        onStart={handleStart}
        // Do not start with a list that does not match the selection yet
        isPending={isPending || isPlaceholderData}
        contacts={contacts}
        types={types}
        onToggleContact={(v) => setContacts((prev) => toggleValue(prev, v))}
        onToggleType={(v) => setTypes((prev) => toggleValue(prev, v))}
      />
    );
  }

  const currentProduct = productSnapshot[currentIndex];
  const showCompleted =
    phase === "completed" || (phase === "contacting" && !currentProduct);

  if (showCompleted) return <SessionCompleted onBack={handleQuit} />;

  return (
    <>
      <ValidatorProgress
        current={currentIndex}
        total={productSnapshot.length}
        onSkip={advance}
        onQuit={handleQuit}
        label="Produit"
      />
      <ContactSessionCard
        key={currentProduct.ean}
        ean={currentProduct.ean}
        onClose={advance}
        onSkip={advance}
      />
    </>
  );
}

export default ContactSessionTool;
