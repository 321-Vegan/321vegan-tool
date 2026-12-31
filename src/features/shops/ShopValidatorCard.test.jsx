import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import axiosInstance from "@/services/axiosInstance";
import { createRQWrapper } from "@/tests/rqtest";
import ShopValidatorCard from "./ShopValidatorCard";

vi.mock("@/services/axiosInstance", () => ({ default: { get: vi.fn() } }));
vi.mock("./ShopMap", () => ({ default: () => null }));

const chains = [
  { id: 1, name: "Biocoop", aliases: [] },
  { id: 2, name: "Naturalia", aliases: [] },
  { id: 3, name: "Épicerie végane", aliases: [] },
];

beforeEach(() => {
  axiosInstance.get.mockReset().mockImplementation(async (url, config) => {
    if (!url.endsWith("/match")) return { data: chains };
    const chain = chains.find(({ name }) =>
      config.params.name.startsWith(name),
    );
    return { data: { retail_chain_id: chain?.id ?? null } };
  });
});

function renderCard(shop) {
  const onValidate = vi.fn();
  render(
    <ShopValidatorCard
      shop={{ id: 9, created_at: "2026-12-31T10:00:00", ...shop }}
      onValidate={onValidate}
      onDelete={vi.fn()}
    />,
    { wrapper: createRQWrapper() },
  );
  return onValidate;
}

const chain = () => screen.getByRole("listbox", { name: "Enseigne" });
const rename = (value) =>
  fireEvent.change(screen.getByLabelText("Nom"), { target: { value } });
const validate = () =>
  fireEvent.click(screen.getByRole("button", { name: "Valider" }));

it("shows the recognized chain, and follows a corrected name", async () => {
  const onValidate = renderCard({ name: "Biocoop Lyon", retail_chain_id: 1 });
  expect(await screen.findByText(/Reconnue d'après le nom/)).toBeVisible();
  await waitFor(() => expect(chain()).toHaveTextContent("Biocoop"));
  rename("Naturalia Lyon");
  await waitFor(() => expect(chain()).toHaveTextContent("Naturalia"));
  rename("Chez Paul");
  expect(await screen.findByText(/Aucune enseigne reconnue/)).toBeVisible();
  validate();
  // Left to the API, which follows the name
  expect(onValidate.mock.calls[0][0]).not.toHaveProperty("retail_chain_id");
});

it("sends the chain chosen by hand, whatever the name", async () => {
  const onValidate = renderCard({ name: "Bicoop", retail_chain_id: null });
  await waitFor(() => expect(chain()).toHaveTextContent("Sélectionnez"));
  fireEvent.click(chain());
  fireEvent.click(screen.getByRole("option", { name: "Biocoop" }));
  expect(screen.getByText("Choisie à la main.")).toBeVisible();
  rename("Naturalia");
  validate();
  expect(onValidate.mock.calls[0][0].retail_chain_id).toBe(1);
});

it("keeps a chain that does not come from the name", async () => {
  renderCard({ name: "Le Pois Chiche", retail_chain_id: 3 });
  expect(await screen.findByText(/Déjà enregistrée/)).toBeVisible();
  rename("Naturalia");
  await new Promise((resolve) => setTimeout(resolve, 600));
  expect(chain()).toHaveTextContent("Épicerie végane");
});
