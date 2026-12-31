import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { getProductCategoriesForSelect } from "@/services/apiProductCategories";
import axiosInstance from "@/services/axiosInstance";
import Select from "@/ui/Select";

vi.mock("@/services/axiosInstance", () => ({ default: { get: vi.fn() } }));

it("only selects matching categories on Enter, including drafts", async () => {
  axiosInstance.get.mockResolvedValue({
    data: [{ id: 1, name: "Boissons" }, { id: 2, name: "Fruits frais", is_published: false }],
  });
  const onChange = vi.fn();
  render(<Select name="category_id" getOptions={getProductCategoriesForSelect} onChange={onChange} />);
  fireEvent.click(screen.getByRole("listbox"));
  const input = screen.getByRole("searchbox");
  fireEvent.change(input, { target: { value: "zzzz" } });
  await screen.findByText("Aucun résultat");
  fireEvent.keyDown(input, { key: "Enter" });
  expect(onChange).not.toHaveBeenCalled();

  fireEvent.change(input, { target: { value: " FRAIS " } });
  await screen.findByRole("option", { name: "Fruits frais" });
  expect(axiosInstance.get).toHaveBeenCalledWith(expect.any(String), {
    params: { include_unpublished: true },
  });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(onChange).toHaveBeenCalledWith(2, expect.any(Object));
});
