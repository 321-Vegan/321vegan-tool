import { buildURLSearchParams, sortByInputFirst } from "@/utils/helpers";
import { API_URL } from "@/utils/constants";
import axiosInstance from "./axiosInstance";

export async function getProductCategories(includeUnpublished = false) {
  try {
    const res = await axiosInstance.get(`${API_URL}/product-categories/`, {
      params: { include_unpublished: includeUnpublished },
    });
    return res.data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't load product categories. Response status: ${error.response.status}`
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't load product categories. Request error: ${error.request}`
      );
    } else {
      throw new Error(
        `Couldn't load product categories. Error: ${error.message}`
      );
    }
  }
}

export async function getSearchProductCategories({
  filters,
  sortBy,
  page,
  size,
}) {
  try {
    const params = buildURLSearchParams(filters, sortBy, page, size);
    const res = await axiosInstance.get(
      [`${API_URL}/product-categories/search`, params].filter(Boolean).join("?")
    );
    const data = await res.data;
    return { data: data.items, count: data.total };
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't load searched product categories. Response status: ${error.response.status}`
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't load searched product categories. Request error: ${error.request}`
      );
    } else {
      throw new Error(
        `Couldn't load searched product categories. Error: ${error.message}`
      );
    }
  }
}

export async function getProductCategoriesForSelect(searchName = "") {
  // These pickers are used in the category and Vegandex editing forms.
  const categories = await getProductCategories(true);
  const term = searchName.trim().toLowerCase();
  const matches = categories
    .filter((category) => category.name.toLowerCase().includes(term))
    .map((category) => ({ value: category.id, label: category.name }));
  return { data: sortByInputFirst(term, matches) };
}

export async function getProductCategory(id) {
  try {
    const res = await axiosInstance.get(`${API_URL}/product-categories/${id}`);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't find product category #${id}. Response status: ${error.response.status}`
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't find product category #${id}. Request error: ${error.request}`
      );
    } else {
      throw new Error(
        `Couldn't find product category #${id}. Error: ${error.message}`
      );
    }
  }
}

export async function createProductCategory({
  name,
  image,
  parent_category_id,
  is_published = false,
}) {
  try {
    const form = new FormData();
    form.append("name", name);
    form.append("file", image);
    form.append("is_published", String(is_published));
    if (parent_category_id != null) {
      form.append("parent_category_id", parent_category_id);
    }
    const res = await axiosInstance.post(
      `${API_URL}/product-categories/`,
      form,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      if (error.response.status === 409)
        throw new Error(`Cette catégorie existe déjà.`);
      if (typeof error.response.data?.detail === "string")
        throw new Error(error.response.data.detail);
      throw new Error(
        `Couldn't create product category. Response status: ${error.response.status}`
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't create product category. Request error: ${error.request}`
      );
    } else {
      throw new Error(
        `Couldn't create product category. Error: ${error.message}`
      );
    }
  }
}

export async function updateProductCategory(id, productCategory) {
  try {
    const res = await axiosInstance.put(
      `${API_URL}/product-categories/${id}`,
      productCategory
    );
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't update product category # ${id}. Response status: ${error.response.status}`
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't update product category # ${id}. Request error: ${error.request}`
      );
    } else {
      throw new Error(
        `Couldn't update product category # ${id}. Error: ${error.message}`
      );
    }
  }
}

export async function uploadProductCategoryImage(id, imageFile) {
  try {
    const formData = new FormData();
    formData.append("file", imageFile);

    const res = await axiosInstance.post(
      `${API_URL}/product-categories/${id}/upload-image`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't upload image for product category # ${id}. Response status: ${error.response.status}`
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't upload image for product category # ${id}. Request error: ${error.request}`
      );
    } else {
      throw new Error(
        `Couldn't upload image for product category # ${id}. Error: ${error.message}`
      );
    }
  }
}

export async function getProductCategoryDeletionPreview(id) {
  const { data } = await axiosInstance.get(
    `${API_URL}/product-categories/${id}/deletion-preview`
  );
  return data;
}

export async function deleteProductCategory({ id, expectedProductCount, expectedChildCount }) {
  try {
    const res = await axiosInstance.delete(
      `${API_URL}/product-categories/${id}`,
      { params: { expected_product_count: expectedProductCount, expected_child_count: expectedChildCount } }
    );
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      if (error.response.status === 409)
        throw new Error(
          "Suppression annulée. Rouvrez la confirmation pour vérifier les produits et les sous-catégories concernés."
        );
      throw new Error(
        `Couldn't delete product category # ${id}. Response status: ${error.response.status}`
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't delete product category # ${id}. Request error: ${error.request}`
      );
    } else {
      throw new Error(
        `Couldn't delete product category # ${id}. Error: ${error.message}`
      );
    }
  }
}
