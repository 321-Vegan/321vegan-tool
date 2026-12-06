import { useQueries, keepPreviousData } from "@tanstack/react-query";

import { getSearchProducts } from "@/services/apiProducts";
import { productsKeys } from "@/features/products/queryKeyFactory";

// 20 products per session is already a lot of brand contacts for a single contributor.
export const SESSION_PAGE_SIZE = 20;

const SORT_BY = "requested_on-desc";

// Only products that still need to be contacted: NEED_CONTACT everywhere,
// plus TO_INVESTIGATE ("Cosmétique à vérif") for cosmetic and household products.
// WAITING_BRAND_REPLY ("Contacté") is already contacted, so it is out of scope.
const SESSION_STATES = ["NEED_CONTACT", "TO_INVESTIGATE"];

const TYPE_STATES = {
  FOOD: ["NEED_CONTACT"],
  COSMETIC: ["NEED_CONTACT", "TO_INVESTIGATE"],
  HOUSEHOLD: ["NEED_CONTACT", "TO_INVESTIGATE"],
};

// brand_contact takes a single value among email/form/none (no "not none"
// operator): "with contact" is fetched as the email list plus the form list,
// and counted as total minus "none".
const EMAIL_FILTER = { field: "brand_contact", value: "email" };
const FORM_FILTER = { field: "brand_contact", value: "form" };
const NO_CONTACT_FILTER = { field: "brand_contact", value: "none" };

export const CONTACT_OPTIONS = {
  WITH_CONTACT: "Avec contact (mail ou formulaire)",
  WITHOUT_CONTACT: "Sans contact",
};

// Whether the product still has to be contacted, e.g. it has not been
// contacted by someone else since the session started.
export function isToContact(product) {
  return Boolean(TYPE_STATES[product.product_type]?.includes(product.state));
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

// The filter sets to fetch the session products with, everything server-side.
// Nothing or both checked in the contact group: no contact filter.
export function buildSessionFilters(types, contacts) {
  const base = scopedFilters(types);
  if (contacts.length !== 1) return [base];
  if (contacts[0] === "WITHOUT_CONTACT") return [[...base, NO_CONTACT_FILTER]];
  return [
    [...base, EMAIL_FILTER],
    [...base, FORM_FILTER],
  ];
}

export function useContactSessionProducts(filtersList) {
  const results = useQueries({
    queries: filtersList.map((filters) => ({
      queryKey: productsKeys.checking(filters, SORT_BY, 1, SESSION_PAGE_SIZE),
      queryFn: () =>
        getSearchProducts({
          filters,
          sortBy: SORT_BY,
          page: 1,
          size: SESSION_PAGE_SIZE,
        }),
      // Keep the previous list when the selection changes, so the setup does
      // not flash a spinner on every checkbox toggle.
      placeholderData: keepPreviousData,
    })),
  });

  // A brand with both an email and a form is in both lists
  const products = [
    ...new Map(
      results.flatMap((r) => r.data?.data || []).map((p) => [p.id, p]),
    ).values(),
  ];

  return {
    isPending: results.some((r) => r.isPending),
    // The list does not match the current selection yet
    isPlaceholderData: results.some((r) => r.isPlaceholderData),
    products,
  };
}

// Totals for a list of filter sets, read from the search endpoint (page 1,
// size 1). The search endpoint supports every filter field, including the
// derived brand_contact one that /products/count does not know.
function useSessionSearchCounts(filtersList) {
  const results = useQueries({
    queries: filtersList.map((filters) => ({
      queryKey: productsKeys.list(filters, "", 1, 1),
      queryFn: () =>
        getSearchProducts({ filters, sortBy: "", page: 1, size: 1 }),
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
// so they update when the user checks alimentaire / cosmétique / entretien),
// plus the number of products matching the whole selection.
export function useContactOptionCounts(types, contacts) {
  const base = scopedFilters(types);
  const [all, withoutContact] = useSessionSearchCounts([
    base,
    [...base, NO_CONTACT_FILTER],
  ]);
  return {
    WITH_CONTACT: withContactOf(all, withoutContact),
    WITHOUT_CONTACT: withoutContact,
    selected: pickContactCount(contacts, all, withoutContact),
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
