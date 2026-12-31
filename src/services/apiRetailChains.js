import { API_URL } from "@/utils/constants";
import axiosInstance from "@/services/axiosInstance";

const URL = `${API_URL}/retail-chains/`;

function chainError(error, action, conflict) {
  const status = error.response?.status;
  if (status === 401) return error;
  if (status === 409 && conflict) return new Error(conflict);
  return new Error(
    `${action} impossible${status ? ` (HTTP ${status})` : ". Vérifiez votre connexion"}.`,
  );
}

export async function getRetailChains() {
  try {
    const { data } = await axiosInstance.get(URL);
    return data;
  } catch (error) {
    throw chainError(error, "Chargement des enseignes");
  }
}

// Id of the chain a shop with this name is linked to, or null.
export async function matchRetailChain(name) {
  try {
    const { data } = await axiosInstance.get(`${URL}match`, {
      params: { name },
    });
    return data.retail_chain_id;
  } catch (error) {
    throw chainError(error, "Recherche de l'enseigne");
  }
}

// Creates the chain, or edits it when it has an id.
export async function saveRetailChain({ id, name, aliases }) {
  try {
    const payload = { name, aliases };
    const { data } = id
      ? await axiosInstance.put(`${URL}${id}`, payload)
      : await axiosInstance.post(URL, payload);
    return data;
  } catch (error) {
    throw chainError(
      error,
      "Enregistrement de l'enseigne",
      "Cette enseigne existe déjà.",
    );
  }
}

export async function deleteRetailChain(id) {
  try {
    await axiosInstance.delete(`${URL}${id}`);
  } catch (error) {
    throw chainError(
      error,
      "Suppression de l'enseigne",
      "Des produits sont vendus dans cette enseigne. Retirez-la de ces produits avant de la supprimer.",
    );
  }
}
