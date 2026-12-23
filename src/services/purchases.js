import apiClient from "@/services";

function unwrap(response) {
  const body = response.data;
  if (body?.success === false) throw new Error(body.message || "Request failed.");
  return body?.data ?? body;
}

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
  const first = await fetchPage({ ...params, pageNumber: 1, pageSize: FULL_LIST_PAGE_SIZE });
  const rows = [...(first.items || [])];
  for (let pageNumber = 2; pageNumber <= (first.totalPages || 1); pageNumber += 1) {
    const next = await fetchPage({ ...params, pageNumber, pageSize: FULL_LIST_PAGE_SIZE });
    rows.push(...(next.items || []));
  }
  return rows;
}

export async function getPurchases(params = {}) {
  return unwrap(await apiClient.get("/Purchase/GetPurchases", { params }));
}

export async function getPurchase(id) {
  return unwrap(await apiClient.get(`/Purchase/GetPurchaseById/${id}`));
}

export async function savePurchase(payload, id) {
  const response = id
    ? await apiClient.put(`/Purchase/UpdatePurchase/${id}`, payload)
    : await apiClient.post("/Purchase/AddPurchase", payload);
  return unwrap(response);
}

export async function deletePurchase(id) {
  return apiClient.delete(`/Purchase/DeletePurchase/${id}`);
}

export async function getPurchaseReturns(params = {}) {
  return unwrap(await apiClient.get("/Purchase/GetPurchaseReturns", { params }));
}

export async function getPurchaseReturn(id) {
  return unwrap(await apiClient.get(`/Purchase/GetPurchaseReturnById/${id}`));
}

export async function savePurchaseReturn(payload) {
  return unwrap(await apiClient.post("/Purchase/AddPurchaseReturn", payload));
}

export async function deletePurchaseReturn(id) {
  return apiClient.delete(`/Purchase/DeletePurchaseReturn/${id}`);
}

export async function getSuppliers(search) {
  return unwrap(await apiClient.get("/Purchase/GetSuppliers", { params: { search } }));
}

export async function getProducts(search, includeInactive = false) {
  return unwrap(await apiClient.get("/Product/GetProducts", { params: { search, includeInactive } }));
}

export async function createProduct(payload) {
  return unwrap(await apiClient.post("/Product/AddProduct", payload));
}

export async function getProduct(id, includeInactive = false) {
  return unwrap(await apiClient.get(`/Product/GetProductById/${id}`, { params: { includeInactive } }));
}

export async function saveProduct(payload, id) {
  return unwrap(id
    ? await apiClient.put(`/Product/UpdateProduct/${id}`, payload)
    : await apiClient.post("/Product/AddProduct", payload));
}

export async function deleteProduct(id) {
  await apiClient.delete(`/Product/DeleteProduct/${id}`);
}

export function money(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function calculatePurchase(lines, discountPercentage, discountAmount, roundOff, taxAmount) {
  const subtotal = money(lines.reduce((sum, line) => sum + Number(line.quantity || 0) * Number(line.unitPrice || 0), 0));
  const lineDiscounts = money(lines.reduce((sum, line) => sum + Number(line.discountAmount || 0), 0));
  const afterLineDiscount = money(subtotal - lineDiscounts);
  const overallDiscount = Number(discountAmount) > 0
    ? money(discountAmount)
    : money(afterLineDiscount * Number(discountPercentage || 0) / 100);
  return {
    subtotal,
    lineDiscounts,
    overallDiscount,
    tax: money(taxAmount || 0),
    roundOff: money(roundOff || 0),
    total: money(afterLineDiscount - overallDiscount + Number(taxAmount || 0) + Number(roundOff || 0)),
  };
}
