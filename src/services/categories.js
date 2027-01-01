import { apiClient } from "@/services";
import { checkApiResponse } from "@/utils/common";

// Names used in the /Category endpoints, such as GetAllCategories and AddCategory.
const endpointNames = {
  categories: { one: "Category", all: "Categories" },
  subcategories: { one: "Subcategory", all: "Subcategories" },
  "product-types": { one: "ProductType", all: "ProductTypes" },
  styles: { one: "Style", all: "Styles" },
  brands: { one: "Brand", all: "Brands" },
};

// resource: a key of endpointNames
export async function getCategoryItems(resource, params = {}) {
  try {
    const response = await apiClient.get(
      `/Category/GetAll${endpointNames[resource].all}`,
      { params },
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error(`Error fetching ${resource}:`, error);
    return checkApiResponse(error);
  }
}

export async function getCategoryItem(resource, id) {
  try {
    const response = await apiClient.get(
      `/Category/Get${endpointNames[resource].one}ById/${id}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error(`Error fetching ${resource} by ID:`, error);
    return checkApiResponse(error);
  }
}

export async function saveCategoryItem(resource, payload, id) {
  try {
    const { one } = endpointNames[resource];
    const response = id
      ? await apiClient.put(`/Category/Update${one}/${id}`, payload)
      : await apiClient.post(`/Category/Add${one}`, payload);
    return checkApiResponse(response);
  } catch (error) {
    console.error(`Error saving ${resource}:`, error);
    return checkApiResponse(error);
  }
}

export async function deleteCategoryItem(resource, id) {
  try {
    // Returns 204 with no body, so there is no response to check.
    await apiClient.delete(
      `/Category/Delete${endpointNames[resource].one}/${id}`,
    );
  } catch (error) {
    console.error(`Error deleting ${resource}:`, error);
    return checkApiResponse(error);
  }
}
