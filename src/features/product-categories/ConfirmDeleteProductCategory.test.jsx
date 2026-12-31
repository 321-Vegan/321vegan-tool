import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { createRQWrapper } from "@/tests/rqtest";
import { deleteProductCategory, getProductCategoryDeletionPreview } from "@/services/apiProductCategories";
import ConfirmDeleteProductCategory from "./ConfirmDeleteProductCategory";

vi.mock("@/services/apiProductCategories", () => ({
  deleteProductCategory: vi.fn(),
  getProductCategoryDeletionPreview: vi.fn(),
}));

function openConfirmation(preview) {
  getProductCategoryDeletionPreview.mockResolvedValue(preview);
  render(
    <ConfirmDeleteProductCategory category={{ id: 7, name: "Boissons" }} onCloseModal={vi.fn()} />,
    { wrapper: createRQWrapper() },
  );
}

beforeEach(() => vi.resetAllMocks());

it("requires confirmation of the displayed product and child counts", async () => {
  openConfirmation({ affected_product_count: 3, child_category_count: 1, has_interesting_products: false });
  const confirm = await screen.findByRole("button", { name: "Supprimer la catégorie" });
  expect(screen.getByText(/3 produits perdront leur catégorie/)).toHaveTextContent("deviendra une catégorie racine");
  expect(deleteProductCategory).not.toHaveBeenCalled();
  fireEvent.click(confirm);
  await waitFor(() => expect(deleteProductCategory.mock.calls[0][0]).toEqual({
    id: 7, expectedProductCount: 3, expectedChildCount: 1,
  }));
});

it("blocks deletion when a Vegandex product directly requires the category", async () => {
  openConfirmation({ affected_product_count: 2, child_category_count: 0, has_interesting_products: true });
  await screen.findByText(/Des produits du Vegandex utilisent cette catégorie/);
  expect(screen.queryByRole("button", { name: "Supprimer la catégorie" })).toBeNull();
});
