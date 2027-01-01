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

// Midnight of a "YYYY-MM-DD" day with the browser's offset, so the server filters on the user's own day.
function toLocalMidnight(day) {
  if (!day) return undefined;
  const date = day.slice(0, 10);
  const offset = -new Date(`${date}T00:00:00`).getTimezoneOffset();
  const pad = (value) => String(value).padStart(2, "0");
  return `${date}T00:00:00${offset < 0 ? "-" : "+"}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`;
}

// Purchase headers, newest first. "from" and "to" are the first and last purchase day to include.
export async function getPurchases({ from, to, ...params } = {}) {
  try {
    const response = await apiClient.get("/Purchase/getPurchaseMaster", {
      params: {
        ...params,
        fromDate: toLocalMidnight(from),
        toDate: toLocalMidnight(to),
      },
    });
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching purchases:", error);
    return checkApiResponse(error);
  }
}

export async function getPurchaseDetails(purchaseMasterId) {
  try {
    const response = await apiClient.get(
      `/Purchase/getPurchaseDetails/${purchaseMasterId}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching purchase details:", error);
    return checkApiResponse(error);
  }
}

// One purchase with its lines. The API has no endpoint for a single header, so look for it in the list.
export async function getPurchase(purchaseMasterId) {
  const details = await getPurchaseDetails(purchaseMasterId);
  let page;
  let pageNumber = 1;
  do {
    page = await getPurchases({ pageNumber, pageSize: FULL_LIST_PAGE_SIZE });
    const purchase = page.items.find(
      (item) => item.purchaseMasterId === Number(purchaseMasterId),
    );
    if (purchase) return { ...purchase, details };
    pageNumber += 1;
  } while (pageNumber <= page.totalPages);
  throw new Error("Purchase was not found.");
}

export async function getPurchaseTotals(purchaseMasterId) {
  try {
    const response = await apiClient.get(
      `/Purchase/getPurchaseTotals/${purchaseMasterId}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching purchase totals:", error);
    return checkApiResponse(error);
  }
}

export async function getInvoiceNo() {
  try {
    const response = await apiClient.get("/Purchase/getInvoiceNo");
    return checkApiResponse(response).invoiceNo;
  } catch (error) {
    console.error("Error fetching invoice number:", error);
    return checkApiResponse(error);
  }
}

// Creates the header only. Returns { purchaseMasterId, invoiceNo }.
export async function createPurchase(payload) {
  try {
    const response = await apiClient.post(
      "/Purchase/purchaseMasterInsert",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error creating purchase:", error);
    return checkApiResponse(error);
  }
}

export async function updatePurchaseBill(payload) {
  try {
    const response = await apiClient.put(
      "/Purchase/purchaseSupplierBillUpdate",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error updating supplier and bill details:", error);
    return checkApiResponse(error);
  }
}

// Saves payment details, round-off and remarks. Returns the new totals.
export async function updatePurchasePayment(payload) {
  try {
    const response = await apiClient.put(
      "/Purchase/purchaseMasterUpdate",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error updating purchase payment:", error);
    return checkApiResponse(error);
  }
}

export async function deletePurchase(purchaseMasterId) {
  try {
    const response = await apiClient.delete(
      `/Purchase/purchaseMasterDelete/${purchaseMasterId}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error deleting purchase:", error);
    return checkApiResponse(error);
  }
}

export async function addPurchaseLine(payload) {
  try {
    const response = await apiClient.post(
      "/Purchase/purchaseDetailInsert",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error adding purchase line:", error);
    return checkApiResponse(error);
  }
}

export async function updatePurchaseLine(payload) {
  try {
    const response = await apiClient.put(
      "/Purchase/purchaseDetailUpdate",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error updating purchase line:", error);
    return checkApiResponse(error);
  }
}

export async function deletePurchaseLine(purchaseDetailId) {
  try {
    const response = await apiClient.delete(
      `/Purchase/purchaseDetailDelete/${purchaseDetailId}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error deleting purchase line:", error);
    return checkApiResponse(error);
  }
}

// The backend has no purchase return endpoints at the moment, so these fail until they return.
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
