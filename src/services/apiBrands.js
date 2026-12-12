import { buildURLSearchParams } from "@/utils/helpers";
import { API_URL } from "@/utils/constants";
import axiosInstance from "@/services/axiosInstance";

export async function getBrands() {
  try {
    const res = await axiosInstance.get(`${API_URL}/brands/`);
    const data = await res.data;
    return { data: data, count: data?.length };
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't load brands. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(`Couldn't load brands. Request error: ${error.request}`);
    } else {
      throw new Error(`Couldn't load brands. Error: ${error.message}`);
    }
  }
}

export async function getSearchBrands({ filters, sortBy, page, size }) {
  try {
    const params = buildURLSearchParams(filters, sortBy, page, size);
    const res = await axiosInstance.get(
      [`${API_URL}/brands/search`, params].filter(Boolean).join("?"),
    );
    const data = await res.data;
    return { data: data.items, count: data.total };
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't load searched brands. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't load searched brands. Request error: ${error.request}`,
      );
    } else {
      throw new Error(`Couldn't load searched brands. Error: ${error.message}`);
    }
  }
}

// A brand as an option of the brand select. Its background is the one it
// inherits when it has none: its closest parent brand's, from backgroundBrand
export function toBrandOption(brand) {
  return {
    value: brand.id,
    label: brand.name,
    background: brand.root_background ?? brand.background,
    backgroundBrand: brand.root_background_brand,
    parent: brand.parent,
  };
}

export async function getBrandsForSelect(searchName) {
  try {
    const params = new URLSearchParams({ name: searchName, page: 1, size: 100 }).toString();
    const res = await axiosInstance.get(`${API_URL}/brands/search/ranked?${params}`);
    const data = await res.data;
    return { data: data.items.map(toBrandOption) };
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't load searched brands. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't load searched brands. Request error: ${error.request}`,
      );
    } else {
      throw new Error(`Couldn't load searched brands. Error: ${error.message}`);
    }
  }
}

export async function getBrandLookalike(searchName) {
  try {
    const params = new URLSearchParams({ name: searchName }).toString();
    const res = await axiosInstance.get(
      `${API_URL}/brands/lookalike?${params}`,
    );
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't find brand with name '${searchName}'. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't find brand with name '${searchName}'. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't find brand with name '${searchName}'. Error: ${error.message}`,
      );
    }
  }
}

export async function getBrand(id) {
  try {
    const res = await axiosInstance.get(`${API_URL}/brands/${id}`);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't find brand #${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't find brand #${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(`Couldn't find brand #${id}. Error: ${error.message}`);
    }
  }
}

export async function createBrand(brand) {
  try {
    const res = await axiosInstance.post(`${API_URL}/brands/`, brand);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      if (error.response.status === 409)
        throw new Error(`Cette marque existe déjà.`);
      throw new Error(
        `Couldn't create brand. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(`Couldn't create brand. Request error: ${error.request}`);
    } else {
      throw new Error(`Couldn't create brand. Error: ${error.message}`);
    }
  }
}

export async function updateBrand(id, brand) {
  try {
    const res = await axiosInstance.put(`${API_URL}/brands/${id}`, brand);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      if (error.response.status === 409)
        throw new Error(`Cette marque existe déjà.`);
      throw new Error(
        `Couldn't update brand # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't update brand # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(`Couldn't update brand # ${id}. Error: ${error.message}`);
    }
  }
}

export async function deleteBrand(id) {
  try {
    const res = await axiosInstance.delete(`${API_URL}/brands/${id}`);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't delete brand # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't delete brand # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(`Couldn't delete brand # ${id}. Error: ${error.message}`);
    }
  }
}

// Merges the brand `sourceId` into the brand `id`, which is kept
export async function mergeBrand(id, sourceId) {
  try {
    const res = await axiosInstance.post(`${API_URL}/brands/${id}/merge`, {
      source_id: sourceId,
    });
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't merge brand # ${sourceId} into brand # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't merge brand # ${sourceId} into brand # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't merge brand # ${sourceId} into brand # ${id}. Error: ${error.message}`,
      );
    }
  }
}

export async function uploadBrandLogo(id, logoFile) {
  try {
    const formData = new FormData();
    formData.append("file", logoFile);

    const res = await axiosInstance.post(
      `${API_URL}/brands/${id}/upload-logo`,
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
        `Couldn't upload logo for brand # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't upload logo for brand # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't upload logo for brand # ${id}. Error: ${error.message}`,
      );
    }
  }
}

export async function deleteBrandLogo(id) {
  try {
    const res = await axiosInstance.delete(`${API_URL}/brands/${id}/logo`);
    const data = await res.data;
    return data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) throw error;
      throw new Error(
        `Couldn't delete logo for brand # ${id}. Response status: ${error.response.status}`,
      );
    } else if (error.request) {
      throw new Error(
        `Couldn't delete logo for brand # ${id}. Request error: ${error.request}`,
      );
    } else {
      throw new Error(
        `Couldn't delete logo for brand # ${id}. Error: ${error.message}`,
      );
    }
  }
}
