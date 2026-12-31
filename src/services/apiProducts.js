import { buildURLSearchParams } from "@/utils/helpers";
import { API_URL } from "@/utils/constants";
import axiosInstance from "./axiosInstance";

export async function countProducts(filters) {
  try {
    const params = new URLSearchParams();
    // FILTER
    if (filters) {
      filters.map((f) => params.append(f.field, f.value));
    }
    const res = await axiosInstance.get(
      [`${API_URL}/products/count`, params.toString()]
        .filter(Boolean)
        .join("?"),
    );
    const data = res.data;
    return data.total;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't load products. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't load products. Request error: ${error.request}`,
      );
    } else {
      throw new Error(`Couldn't load products. Error: ${error.message}`);
    }
  }
}

export async function getProducts() {
  try {
    const res = await axiosInstance.get(`${API_URL}/products/`);
    const data = res.data;
    return { data: data, count: data?.length };
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't load products. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't load products. Request error: ${error.request}`,
      );
    } else {
      throw new Error(`Couldn't load products. Error: ${error.message}`);
    }
  }
}

export async function getSearchProducts({
  filters,
  sortBy,
  page,
  size,
  signal,
}) {
  try {
    const params = buildURLSearchParams(filters, sortBy, page, size);
    const res = await axiosInstance.get(
      [`${API_URL}/products/search`, params].filter(Boolean).join("?"),
      { signal },
    );
    const data = await res.data;
    return { data: data.items, count: data.total };
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't load searched products. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't load searched products. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't load searched products. Error: ${error.message}`,
      );
    }
  }
}

// The Vegandex-style picker filters names and partial EANs locally. Read every
// page for this brand so a match can also come from beyond the first 100 items.
export async function getProductsByBrand(brandId, productType, signal) {
  const filters = [{ field: "brand___id", value: brandId }];
  if (productType) filters.push({ field: "product_type", value: productType });
  const products = [];
  const size = 100;
  for (let page = 1; ; page++) {
    const { data, count } = await getSearchProducts({
      filters,
      sortBy: "id-asc",
      page,
      size,
      signal,
    });
    products.push(...data);
    if (data.length < size || page * size >= count) return products;
  }
}

// Creation and changes of the product, newest first (contributors).
export async function getProductHistory(id) {
  try {
    const res = await axiosInstance.get(`${API_URL}/products/${id}/history`);
    return res.data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't load product #${id} history. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't load product #${id} history. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't load product #${id} history. Error: ${error.message}`,
      );
    }
  }
}

export async function getProduct(id) {
  try {
    const res = await axiosInstance.get(`${API_URL}/products/${id}`);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't find product #${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't find product #${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(`Couldn't find product #${id}. Error: ${error.message}`);
    }
  }
}

export async function getProductByEan(ean) {
  try {
    const res = await axiosInstance.get(`${API_URL}/products/ean/${ean}`);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't find product by ean #${ean}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't find product by ean #${ean}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't find product by ean #${ean}. Error: ${error.message}`,
      );
    }
  }
}

export async function createProduct(product) {
  try {
    const res = await axiosInstance.post(`${API_URL}/products/`, product);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      if (error.response.status === 409)
        throw new Error(`Ce produit existe déjà.`);
      throw new Error(
        `Couldn't create product. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't create product. Request error: ${error.request}`,
      );
    } else {
      throw new Error(`Couldn't create product. Error: ${error.message}`);
    }
  }
}

function productLockError(detail) {
  return new Error(
    `Ce produit est en cours de vérification par ${detail.locked_by}.`,
  );
}

export async function updateProduct(id, product) {
  try {
    const res = await axiosInstance.put(`${API_URL}/products/${id}`, product);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      if (error.response.status === 409)
        throw new Error(`Ce produit existe déjà.`);
      if (error.response.status === 423)
        throw productLockError(error.response.data.detail);
      if (
        error.response.status === 400 &&
        typeof error.response.data?.detail === "string"
      )
        throw new Error(error.response.data.detail);
      throw new Error(
        `Couldn't update product # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't update product # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't update product # ${id}. Error: ${error.message}`,
      );
    }
  }
}

// Take or renew the validation lock of the product.
// Returns null when we hold it, or the lock ({ locked_by, locked_at }) of the contributor already on it.
export async function lockProduct(id) {
  try {
    await axiosInstance.post(`${API_URL}/products/${id}/lock`);
    return null;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      if (error.response.status === 423) return error.response.data.detail;
      throw new Error(
        `Couldn't lock product # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't lock product # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(`Couldn't lock product # ${id}. Error: ${error.message}`);
    }
  }
}

export async function unlockProduct(id) {
  try {
    await axiosInstance.delete(`${API_URL}/products/${id}/lock`);
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't unlock product # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't unlock product # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't unlock product # ${id}. Error: ${error.message}`,
      );
    }
  }
}

// When the tab is closed, axios requests are cancelled: a keepalive fetch can outlive the page.
// Best effort only, the lock expires on its own otherwise.
export function unlockProductOnLeave(id) {
  fetch(`${API_URL}/products/${id}/lock`, {
    method: "DELETE",
    keepalive: true,
    credentials: "include",
    headers: {
      Authorization: axiosInstance.defaults.headers.common.Authorization,
    },
  }).catch(() => {});
}

export async function deleteProduct(id) {
  try {
    const res = await axiosInstance.delete(`${API_URL}/products/${id}`);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't delete product # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't delete product # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't delete product # ${id}. Error: ${error.message}`,
      );
    }
  }
}

export function uploadProductImage(id, imageFile) {
  return uploadProductPhoto(id, imageFile, "image");
}

export function uploadProductFeaturedPhoto(id, imageFile) {
  return uploadProductPhoto(id, imageFile, "featured-photo");
}

const unsupportedPhoto =
  "Format non pris en charge. Choisissez une image JPG, PNG ou WebP.";
const oversizedPhoto = "L’image dépasse la taille maximale de 5 Mo.";

export function getProductPhotoError(file) {
  if (!file) return null;
  if (
    !/\.(png|jpe?g|webp)$/i.test(file.name) ||
    !["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(file.type)
  ) {
    return unsupportedPhoto;
  }
  if (file.size > 5 * 1024 * 1024) return oversizedPhoto;
  return null;
}

async function uploadProductPhoto(id, imageFile, endpoint) {
  try {
    const formData = new FormData();
    formData.append("file", imageFile);

    const res = await axiosInstance.post(
      `${API_URL}/products/${id}/${endpoint}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      const detail = error.response.data?.detail;
      if (error.response.status === 423) throw productLockError(detail);
      if (typeof detail === "string") {
        const reason = detail.replace(/^Error uploading image: 400: /, "");
        if (reason === "Unsupported file format. Use JPG, PNG or WebP.")
          throw new Error(unsupportedPhoto);
        if (reason === "File is too large. Maximum size: 5MB.")
          throw new Error(oversizedPhoto);
        if (reason === "Invalid image file.")
          throw new Error(
            "L’image est illisible. Essayez de la réexporter en PNG ou en JPEG.",
          );
      }
      throw new Error(
        `L’envoi de la photo a échoué (HTTP ${error.response.status}).`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't upload image for product # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't upload image for product # ${id}. Error: ${error.message}`,
      );
    }
  }
}

export async function deleteProductImage(id) {
  try {
    const res = await axiosInstance.delete(`${API_URL}/products/${id}/image`);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't delete image for product # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't delete image for product # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't delete image for product # ${id}. Error: ${error.message}`,
      );
    }
  }
}

export async function uploadProductBrandAnswer(id, imageFile) {
  try {
    const formData = new FormData();
    formData.append("file", imageFile);

    const res = await axiosInstance.post(
      `${API_URL}/products/${id}/brand-answer`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't upload brand answer for product # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't upload brand answer for product # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't upload brand answer for product # ${id}. Error: ${error.message}`,
      );
    }
  }
}

export async function deleteProductBrandAnswer(id) {
  try {
    const res = await axiosInstance.delete(
      `${API_URL}/products/${id}/brand-answer`,
    );
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't delete brand answer for product # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't delete brand answer for product # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't delete brand answer for product # ${id}. Error: ${error.message}`,
      );
    }
  }
}
