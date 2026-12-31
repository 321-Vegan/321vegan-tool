import { beforeEach, expect, it, vi } from "vitest";
import { getSearchProducts } from "@/services/apiProducts";
import { findProducts, isValidBarcode } from "./findProducts";
import { hasTransparentPixels } from "./photoBackground";

vi.mock("@/services/apiProducts", () => ({ getSearchProducts: vi.fn() }));

beforeEach(() => {
  getSearchProducts.mockReset().mockResolvedValue({ data: [] });
});

it("checks the last digit of a barcode", () => {
  for (const ean of ["3017620422003", "96385074", "036000291452"])
    expect(isValidBarcode(ean), ean).toBe(true);
  for (const ean of ["3017620422004", "301762042200", "123", "abc"])
    expect(isValidBarcode(ean), ean).toBe(false);
});

it("only offers to create a product from a valid unknown barcode", async () => {
  const option = async (term) => (await findProducts(term)).data[0];
  expect(await option("3017620 422003")).toMatchObject({
    createEan: "3017620422003",
  });
  expect(await option("3017620422004")).toMatchObject({ disabled: true });
  expect(await option("saucisse")).toMatchObject({ disabled: true });
  getSearchProducts.mockRejectedValue(new Error());
  expect(await option("3017620422003")).toMatchObject({ disabled: true });
});

it("searches vegan food by name, and any product by barcode", async () => {
  await findProducts("saucisse");
  await findProducts("3017620422003");
  const [byName, byBarcode] = getSearchProducts.mock.calls.map(
    ([{ filters }]) => filters.map(({ field }) => field),
  );
  expect(byName).toEqual(["search", "status", "product_type"]);
  expect(byBarcode).toEqual(["search"]);
});

it("tells a cut-out photo from a full one", () => {
  const pixels = (alphas) => alphas.flatMap((alpha) => [0, 0, 0, alpha]);
  expect(hasTransparentPixels(pixels(Array(100).fill(255)))).toBe(false);
  expect(
    hasTransparentPixels(
      pixels([...Array(90).fill(255), ...Array(10).fill(0)]),
    ),
  ).toBe(true);
});
