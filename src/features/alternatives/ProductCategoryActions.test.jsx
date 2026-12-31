import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { getOffProduct } from "@/services/apiOpenFoodFacts";
import axiosInstance from "@/services/axiosInstance";
import { createRQWrapper } from "@/tests/rqtest";
import AddCategoryProduct from "./AddCategoryProduct";
import ProductCategoryActions from "./ProductCategoryActions";

vi.mock("@/services/axiosInstance", () => ({
  default: { put: vi.fn(), get: vi.fn(), post: vi.fn() },
}));
vi.mock("@/services/apiOpenFoodFacts", () => ({ getOffProduct: vi.fn() }));

const product = {
  id: 7,
  name: "Jus",
  ean: "123",
  status: "VEGAN",
  product_type: "FOOD",
  featured_photo: "jus.webp",
  is_bio: null,
  retail_chains: [{ id: 1, name: "Biocoop" }],
};
const category = { id: 3, name: "Boissons" };

const chains = [
  { id: 1, name: "Biocoop", aliases: [] },
  { id: 2, name: "Naturalia", aliases: [] },
];
// What the search finds
let found;

beforeEach(() => {
  found = [product];
  getOffProduct.mockReset().mockResolvedValue(null);
  axiosInstance.post.mockReset();
  axiosInstance.put.mockReset().mockResolvedValue({ data: {} });
  axiosInstance.get.mockReset().mockImplementation(async (url, config) => {
    if (url.includes("/products/search"))
      return { data: { items: found, total: found.length } };
    if (url.endsWith("/match")) {
      const chain = chains.find(({ name }) => name === config.params.name);
      return { data: { retail_chain_id: chain?.id ?? null } };
    }
    if (url.includes("/brands/lookalike"))
      return { data: { id: 5, name: "Happyvore" } };
    return { data: chains };
  });
});

function expectCategoryChange(categoryId) {
  return waitFor(() =>
    expect(axiosInstance.put).toHaveBeenCalledWith(
      expect.stringMatching(/products\/7$/),
      { category_id: categoryId },
    ),
  );
}

async function search(term, optionName) {
  render(
    <AddCategoryProduct
      category={category}
      categories={[category]}
      onCloseModal={vi.fn()}
    />,
    { wrapper: createRQWrapper() },
  );
  fireEvent.click(screen.getByRole("listbox", { name: "Produit" }));
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: term } });
  fireEvent.click(await screen.findByRole("option", { name: optionName }));
}

it("adds a product without resubmitting its displayed EAN", async () => {
  await search("jus", /Jus/);
  fireEvent.click(screen.getByRole("button", { name: "Ajouter" }));
  await expectCategoryChange(category.id);
});

it("adds a product with its organic label and chains", async () => {
  await search("jus", /Jus/);
  fireEvent.click(screen.getByRole("radio", { name: "Non bio" }));
  const chains = screen.getByRole("listbox", { name: "Enseignes" });
  await waitFor(() => expect(chains).toHaveTextContent("Biocoop"));
  fireEvent.click(chains);
  fireEvent.click(screen.getByRole("option", { name: "Naturalia" }));
  fireEvent.click(screen.getByRole("button", { name: "Ajouter" }));
  await waitFor(() =>
    expect(axiosInstance.put).toHaveBeenCalledWith(
      expect.stringMatching(/products\/7$/),
      { category_id: 3, is_bio: false, retail_chain_ids: [1, 2] },
    ),
  );
});

it("refuses a product that is not vegan", async () => {
  found = [{ ...product, status: "NON_VEGAN" }];
  await search("3017620422003", /Jus/);
  expect(screen.getByRole("alert")).toHaveTextContent("Non vegan");
  expect(screen.getByRole("button", { name: "Ajouter" })).toBeDisabled();
});

it("refuses it even when it already has this category", async () => {
  found = [{ ...product, status: "NON_VEGAN", category_id: category.id }];
  await search("3017620422003", /Jus/);
  fireEvent.click(screen.getByRole("radio", { name: "Bio" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Non vegan");
  expect(screen.getByRole("button", { name: "Enregistrer" })).toBeDisabled();
});

it("takes the label and the chains from Open Food Facts on demand", async () => {
  getOffProduct.mockResolvedValue({
    labels_tags: ["en:organic"],
    stores: "Naturalia, Vegami",
  });
  await search("jus", /Jus/);
  expect(await screen.findByText(/non reconnu : Vegami/)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Reprendre" }));
  expect(screen.getByRole("radio", { name: "Bio" })).toBeChecked();
  fireEvent.click(screen.getByRole("button", { name: "Ajouter" }));
  await waitFor(() =>
    expect(axiosInstance.put).toHaveBeenCalledWith(
      expect.stringMatching(/products\/7$/),
      { category_id: 3, is_bio: true, retail_chain_ids: [1, 2] },
    ),
  );
});

it("creates a missing product from its barcode, then goes on with it", async () => {
  found = [];
  getOffProduct.mockResolvedValue({
    product_name: "Saucisses",
    brands: "Happyvore",
  });
  axiosInstance.post.mockResolvedValue({
    data: { ...product, id: 8, name: "Saucisses", ean: "3017620422003" },
  });
  await search("3017620422003", /créer 3017620422003/);
  const create = await screen.findByRole("button", {
    name: /Créer et continuer/,
  });
  expect(screen.getByRole("listbox", { name: "Marque" })).toHaveTextContent(
    "Happyvore",
  );
  expect(create).toBeDisabled();
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(create);
  expect(await screen.findByRole("button", { name: "Ajouter" })).toBeEnabled();
  expect(axiosInstance.post.mock.calls[0][1]).toEqual({
    ean: "3017620422003",
    name: "Saucisses",
    brand_id: 5,
    product_type: "FOOD",
    status: "VEGAN",
    state: "WAITING_PUBLISH",
  });
});

it("edits only what changed on a listed product", async () => {
  render(<ProductCategoryActions product={product} destinations={[]} />, {
    wrapper: createRQWrapper(),
  });
  fireEvent.click(screen.getByRole("button", { name: /Modifier le bio/ }));
  expect(screen.getByRole("button", { name: "Enregistrer" })).toBeDisabled();
  fireEvent.click(screen.getByRole("radio", { name: "Bio" }));
  fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
  await waitFor(() =>
    expect(axiosInstance.put).toHaveBeenCalledWith(
      expect.stringMatching(/products\/7$/),
      { is_bio: true },
    ),
  );
});

it("clears only the category when removing a product", async () => {
  render(<ProductCategoryActions product={product} destinations={[]} />, {
    wrapper: createRQWrapper(),
  });
  fireEvent.click(screen.getByRole("button", { name: /Retirer Jus/ }));
  fireEvent.click(screen.getByRole("button", { name: "Retirer" }));
  await expectCategoryChange(null);
});
