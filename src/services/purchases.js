import { apiClient } from "@/services";
import { checkApiResponse } from "@/utils/common";

export function getApiError(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.errors?.join?.(", ") ||
    error?.message ||
    "The request could not be completed."
  );
}

const FULL_LIST_PAGE_SIZE = 100;

export async function fetchAllPages(fetchPage, params = {}) {
  const first = await fetchPage({
    ...params,
    pageNumber: 1,
    pageSize: FULL_LIST_PAGE_SIZE,
  });
  const rows = [...(first.items || [])];
  for (
    let pageNumber = 2;
    pageNumber <= (first.totalPages || 1);
    pageNumber += 1
  ) {
    const next = await fetchPage({
      ...params,
      pageNumber,
      pageSize: FULL_LIST_PAGE_SIZE,
    });
    rows.push(...(next.items || []));
  }
  return rows;
}

export async function getPurchases(params = {}) {
  try {
    const response = await apiClient.get("/Purchase/GetPurchases", {
      params,
    });
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching purchases:", error);
    return checkApiResponse(error);
  }
}

export async function getPurchase(id) {
  try {
    const response = await apiClient.get(`/Purchase/GetPurchaseById/${id}`);
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching purchase by ID:", error);
    return checkApiResponse(error);
  }
}

export async function savePurchase(payload, id) {
  try {
    const response = id
      ? await apiClient.put(`/Purchase/UpdatePurchase/${id}`, payload)
      : await apiClient.post("/Purchase/AddPurchase", payload);
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error saving purchase:", error);
    return checkApiResponse(error);
  }
}

export async function deletePurchase(id) {
  try {
    // Returns 204 with no body, so there is no response to check.
    await apiClient.delete(`/Purchase/DeletePurchase/${id}`);
  } catch (error) {
    console.error("Error deleting purchase:", error);
    return checkApiResponse(error);
  }
}

export async function getPurchaseReturns(params = {}) {
  try {
    const response = await apiClient.get("/PurchaseReturn/GetPurchaseReturns", {
      params,
    });
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching purchase returns:", error);
    return checkApiResponse(error);
  }
}

export async function getPurchaseReturn(id) {
  try {
    const response = await apiClient.get(
      `/PurchaseReturn/GetPurchaseReturnById/${id}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching purchase return by ID:", error);
    return checkApiResponse(error);
  }
}

export async function savePurchaseReturn(payload) {
  try {
    const response = await apiClient.post(
      "/PurchaseReturn/AddPurchaseReturn",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error saving purchase return:", error);
    return checkApiResponse(error);
  }
}

export async function deletePurchaseReturn(id) {
  try {
    // Returns 204 with no body, so there is no response to check.
    await apiClient.delete(`/PurchaseReturn/DeletePurchaseReturn/${id}`);
  } catch (error) {
    console.error("Error deleting purchase return:", error);
    return checkApiResponse(error);
  }
}

export async function getSuppliers(search) {
  try {
    const response = await apiClient.get("/Supplier/GetSupplierOptions", {
      params: { search },
    });
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching suppliers:", error);
    return checkApiResponse(error);
  }
}

export async function getProducts(search, includeInactive = false) {
  try {
    const response = await apiClient.get("/Product/GetProducts", {
      params: { search, includeInactive },
    });
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching products:", error);
    return checkApiResponse(error);
  }
}

export async function createProduct(payload) {
  try {
    const response = await apiClient.post("/Product/AddProduct", payload);
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error creating product:", error);
    return checkApiResponse(error);
  }
}

export async function getProduct(id, includeInactive = false) {
  try {
    const response = await apiClient.get(`/Product/GetProductById/${id}`, {
      params: { includeInactive },
    });
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    return checkApiResponse(error);
  }
}

export async function saveProduct(payload, id) {
  try {
    const response = id
      ? await apiClient.put(`/Product/UpdateProduct/${id}`, payload)
      : await apiClient.post("/Product/AddProduct", payload);
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error saving product:", error);
    return checkApiResponse(error);
  }
}

export async function deleteProduct(id) {
  try {
    // Returns 204 with no body, so there is no response to check.
    await apiClient.delete(`/Product/DeleteProduct/${id}`);
  } catch (error) {
    console.error("Error deleting product:", error);
    return checkApiResponse(error);
  }
}

export function money(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function calculatePurchase(
  lines,
  discountPercentage,
  discountAmount,
  roundOff,
  taxAmount,
) {
  const subtotal = money(
    lines.reduce(
      (sum, line) =>
        sum + Number(line.quantity || 0) * Number(line.unitPrice || 0),
      0,
    ),
  );
  const lineDiscounts = money(
    lines.reduce((sum, line) => sum + Number(line.discountAmount || 0), 0),
  );
  const afterLineDiscount = money(subtotal - lineDiscounts);
  const overallDiscount =
    Number(discountAmount) > 0
      ? money(discountAmount)
      : money((afterLineDiscount * Number(discountPercentage || 0)) / 100);
  return {
    subtotal,
    lineDiscounts,
    overallDiscount,
    tax: money(taxAmount || 0),
    roundOff: money(roundOff || 0),
    total: money(
      afterLineDiscount -
        overallDiscount +
        Number(taxAmount || 0) +
        Number(roundOff || 0),
    ),
  };
}
