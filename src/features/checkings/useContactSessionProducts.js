import { useQuery, useQueries, keepPreviousData } from "@tanstack/react-query";

import { getSearchProducts } from "@/services/apiProducts";
import { productsKeys } from "@/features/products/queryKeyFactory";

// 20 products per session is already a lot of brand contacts for a single contributor.
const SESSION_PAGE_SIZE = 20;

// Only products that still need to be contacted: NEED_CONTACT everywhere,
// plus TO_INVESTIGATE ("Cosmétique à vérif") for cosmetic and household products.
// WAITING_BRAND_REPLY ("Contacté") is already contacted, so it is out of scope.
const SESSION_STATES = ["NEED_CONTACT", "TO_INVESTIGATE"];

const TYPE_STATES = {
  FOOD: ["NEED_CONTACT"],
  COSMETIC: ["NEED_CONTACT", "TO_INVESTIGATE"],
  HOUSEHOLD: ["NEED_CONTACT", "TO_INVESTIGATE"],
};

// brand_contact only accepts email/form/none (no "not none" operator),
// so "with contact" is always computed as total minus "none".
const NO_CONTACT_FILTER = { field: "brand_contact", value: "none" };

export const CONTACT_OPTIONS = {
  WITH_CONTACT: "Avec contact (mail ou formulaire)",
  WITHOUT_CONTACT: "Sans contact",
};

export function hasBrandContact(product) {
  return Boolean(
    product.brand?.root_email || product.brand?.root_contact_form_url,
  );
}

export function contactOptionOf(product) {
  return hasBrandContact(product) ? "WITH_CONTACT" : "WITHOUT_CONTACT";
}

// A product matches when it fits at least one selected contact option (or none
// selected) and at least one selected product type (or none selected).
export function matchesSessionFilters(product, { contacts = [], types = [] }) {
  const contactMatch =
    contacts.length === 0 || contacts.includes(contactOptionOf(product));
  const typeMatch =
    types.length === 0 || types.includes(product.product_type);
  return contactMatch && typeMatch;
}

// Filters for a given type selection. The state scope depends on the
// selected types: FOOD only looks at NEED_CONTACT, cosmetic/household
// also include TO_INVESTIGATE.
function scopedFilters(types) {
  const states =
    types.length === 0 ||
    types.includes("COSMETIC") ||
    types.includes("HOUSEHOLD")
      ? SESSION_STATES
      : TYPE_STATES.FOOD;

  const filters = [{ field: "state__in", value: states.join(",") }];
  if (types.length > 0) {
    filters.push(
      types.length === 1
        ? { field: "product_type", value: types[0] }
        : { field: "product_type__in", value: types.join(",") },
    );
  }
  return filters;
}

function typeFilters(type) {
  return [
    { field: "state__in", value: TYPE_STATES[type].join(",") },
    { field: "product_type", value: type },
  ];
}

// Filters used to fetch the session products: type/state scope from the
// selected types, plus brand_contact=none server-side when only "without
// contact" is selected ("with contact" is applied client-side, since
// brand_contact has no "not none" operator).
export function buildSessionFilters(types, contacts) {
  const filters = scopedFilters(types);
  if (contacts.length === 1 && contacts[0] === "WITHOUT_CONTACT") {
    filters.push(NO_CONTACT_FILTER);
  }
  return filters;
}

export function useContactSessionProducts(filters, enabled = false) {
  const sortBy = "requested_on-desc";

  const {
    isPending,
    data: { data: products, count: totalCount } = {},
    error,
  } = useQuery({
    queryKey: productsKeys.checking(filters, sortBy, 1, SESSION_PAGE_SIZE),
    queryFn: () =>
      getSearchProducts({
        filters,
        sortBy,
        page: 1,
        size: SESSION_PAGE_SIZE,
      }),
    // Keep the previous list when the selection changes, so the setup does
    // not flash a spinner on every checkbox toggle.
    placeholderData: keepPreviousData,
    enabled,
  });

  return { isPending, error, products: products || [], totalCount };
}

// Totals for a list of filter sets, read from the search endpoint (page 1,
// size 1). The search endpoint supports every filter field, including the
// derived brand_contact one that /products/count does not know.
function useSessionSearchCounts(filtersList) {
  const results = useQueries({
    queries: filtersList.map((filters) => ({
      queryKey: productsKeys.list(filters, "", 1, 1),
      queryFn: () => getSearchProducts({ filters, sortBy: "", page: 1, size: 1 }),
    })),
  });
  return results.map((r) => r.data?.count || 0);
}

function withContactOf(all, withoutContact) {
  return Math.max(all - withoutContact, 0);
}

// Apply the contact selection to a pair of (total, withoutContact) counts.
function pickContactCount(contacts, all, withoutContact) {
  if (contacts.length !== 1) return all;
  if (contacts[0] === "WITHOUT_CONTACT") return withoutContact;
  return withContactOf(all, withoutContact);
}

// Contact option counts for the currently selected types (used by the setup
// so they update when the user checks alimentaire / cosmétique / entretien).
export function useContactOptionCounts(types) {
  const base = scopedFilters(types);
  const [all, withoutContact] = useSessionSearchCounts([
    base,
    [...base, NO_CONTACT_FILTER],
  ]);
  return {
    WITH_CONTACT: withContactOf(all, withoutContact),
    WITHOUT_CONTACT: withoutContact,
  };
}

// Product type counts for the currently selected contact option (used by the
// setup so they update when the user checks avec/sans contact).
export function useTypeOptionCounts(contacts) {
  const types = Object.keys(TYPE_STATES);
  const counts = useSessionSearchCounts(
    types.flatMap((type) => [
      typeFilters(type),
      [...typeFilters(type), NO_CONTACT_FILTER],
    ]),
  );
  return Object.fromEntries(
    types.map((type, i) => [
      type,
      pickContactCount(contacts, counts[2 * i], counts[2 * i + 1]),
    ]),
  );
}

// Real number of products matching the current setup selection.
export function useSessionFilteredCount(contacts, types) {
  const base = scopedFilters(types);
  const [all, withoutContact] = useSessionSearchCounts([
    base,
    [...base, NO_CONTACT_FILTER],
  ]);
  return pickContactCount(contacts, all, withoutContact);
}
