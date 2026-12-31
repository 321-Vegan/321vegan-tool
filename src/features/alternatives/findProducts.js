import { getSearchProducts } from "@/services/apiProducts";

const BARCODE_LENGTHS = [8, 12, 13, 14];

// Whether the check digit (the last one) matches the others
export function isValidBarcode(ean) {
  if (!/^\d+$/.test(ean) || !BARCODE_LENGTHS.includes(ean.length)) return false;
  const digits = [...ean].reverse().map(Number);
  const sum = digits.reduce(
    (total, digit, i) => total + digit * (i % 2 ? 3 : 1),
    0,
  );
  return sum % 10 === 0;
}

export function toProductOption(product) {
  const name = product.name || "Produit sans nom";
  const label = [name, product.brand?.name].filter(Boolean).join(" · ");
  return { value: product.id, label: `${label} (${product.ean})`, product };
}

function message(label) {
  return { data: [{ value: "message", label, disabled: true }] };
}

// Options of the product picker. A barcode finds any product, to tell why it
// can't be added, or offers to create it. A name finds the vegan food only.
export async function findProducts(term) {
  const digits = term.replace(/\s/g, "");
  const isBarcode = /^\d{6,}$/.test(digits);
  const filters = [{ field: "search", value: term }];
  if (!isBarcode)
    filters.push(
      { field: "status", value: "VEGAN" },
      { field: "product_type", value: "FOOD" },
    );

  let products;
  try {
    products = (await getSearchProducts({ filters, page: 1, size: 30 })).data;
  } catch {
    return message("Recherche impossible. Réessayez.");
  }

  if (products.length) return { data: products.map(toProductOption) };
  if (!isBarcode)
    return message(
      "Aucun produit vegan à ce nom. Cherchez son code-barres pour le créer.",
    );
  if (!isValidBarcode(digits))
    return message("Code-barres inconnu et invalide. Vérifiez les chiffres.");
  return {
    data: [
      {
        value: `create-${digits}`,
        label: `Produit inconnu : créer ${digits}`,
        createEan: digits,
      },
    ],
  };
}
