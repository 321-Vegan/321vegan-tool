import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { useBrandProductOptions } from "@/features/products/useBrandProductOptions";
import axiosInstance from "@/services/axiosInstance";
import { createRQWrapper } from "@/tests/rqtest";
import AddCategoryProduct from "./AddCategoryProduct";
import ProductCategoryActions from "./ProductCategoryActions";

vi.mock("@/services/axiosInstance", () => ({ default: { put: vi.fn() } }));
vi.mock("@/features/products/useBrandProductOptions", () => ({
  useBrandProductOptions: vi.fn(),
}));

const product = { id: 7, name: "Jus", ean: "123", featured_photo: "jus.webp" };
const category = { id: 3, name: "Boissons" };

beforeEach(() => {
  axiosInstance.put.mockReset().mockResolvedValue({ data: {} });
});

function expectCategoryChange(categoryId) {
  return waitFor(() =>
    expect(axiosInstance.put).toHaveBeenCalledWith(
      expect.stringMatching(/products\/7$/),
      { category_id: categoryId },
    ),
  );
}

it("adds a product without resubmitting its displayed EAN", async () => {
  useBrandProductOptions.mockReturnValue({
    data: [{ value: product.ean, label: product.name, product }],
  });
  render(
    <AddCategoryProduct category={category} categories={[category]} onCloseModal={vi.fn()} />,
    { wrapper: createRQWrapper() },
  );
  fireEvent.click(screen.getByRole("listbox", { name: /Code-barres/ }));
  fireEvent.click(screen.getByRole("option", { name: product.name }));
  fireEvent.click(screen.getByRole("button", { name: "Ajouter" }));
  await expectCategoryChange(category.id);
});

it("clears only the category when removing a product", async () => {
  render(<ProductCategoryActions product={product} destinations={[]} />, {
    wrapper: createRQWrapper(),
  });
  fireEvent.click(screen.getByRole("button", { name: /Retirer Jus/ }));
  fireEvent.click(screen.getByRole("button", { name: "Retirer" }));
  await expectCategoryChange(null);
});
