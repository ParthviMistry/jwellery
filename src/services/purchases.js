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
    const response = await apiClient.get("/Purchase/GetPurchaseMaster", {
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
      `/Purchase/GetPurchaseDetails/${purchaseMasterId}`,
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
      `/Purchase/GetPurchaseTotals/${purchaseMasterId}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching purchase totals:", error);
    return checkApiResponse(error);
  }
}

export async function getInvoiceNo() {
  try {
    const response = await apiClient.get("/Purchase/GetInvoiceNo");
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
      "/Purchase/PurchaseMasterInsert",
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
      "/Purchase/PurchaseSupplierBillUpdate",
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
      "/Purchase/PurchaseMasterUpdate",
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
      `/Purchase/PurchaseMasterDelete/${purchaseMasterId}`,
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
      "/Purchase/PurchaseDetailInsert",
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
      "/Purchase/PurchaseDetailUpdate",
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
      `/Purchase/PurchaseDetailDelete/${purchaseDetailId}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error deleting purchase line:", error);
    return checkApiResponse(error);
  }
}

// Purchase return headers, newest first. "from" and "to" are the first and last return day to include.
export async function getPurchaseReturns({ from, to, ...params } = {}) {
  try {
    const response = await apiClient.get(
      "/PurchaseReturn/GetPurchaseReturnMaster",
      {
        params: {
          ...params,
          fromDate: toLocalMidnight(from),
          toDate: toLocalMidnight(to),
        },
      },
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching purchase returns:", error);
    return checkApiResponse(error);
  }
}

export async function getPurchaseReturnDetails(purchaseReturnMasterId) {
  try {
    const response = await apiClient.get(
      `/PurchaseReturn/GetPurchaseReturnDetails/${purchaseReturnMasterId}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching purchase return details:", error);
    return checkApiResponse(error);
  }
}

// One return with its lines. The API has no endpoint for a single header, so look for it in the list.
export async function getPurchaseReturn(purchaseReturnMasterId) {
  const details = await getPurchaseReturnDetails(purchaseReturnMasterId);
  const returns = await fetchAllPages(getPurchaseReturns);
  const purchaseReturn = returns.find(
    (item) => item.purchaseReturnMasterId === Number(purchaseReturnMasterId),
  );
  if (!purchaseReturn) throw new Error("Purchase return was not found.");
  return { ...purchaseReturn, details };
}

// Creates the header only. Returns { purchaseReturnMasterId, purchaseReturnNo }.
export async function createPurchaseReturn(payload) {
  try {
    const response = await apiClient.post(
      "/PurchaseReturn/PurchaseReturnMasterInsert",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error creating purchase return:", error);
    return checkApiResponse(error);
  }
}

export async function addPurchaseReturnLine(payload) {
  try {
    const response = await apiClient.post(
      "/PurchaseReturn/PurchaseReturnDetailInsert",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error adding purchase return line:", error);
    return checkApiResponse(error);
  }
}

export async function updatePurchaseReturnLine(payload) {
  try {
    const response = await apiClient.put(
      "/PurchaseReturn/PurchaseReturnDetailUpdate",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error updating purchase return line:", error);
    return checkApiResponse(error);
  }
}

export async function deletePurchaseReturnLine(purchaseReturnDetailId) {
  try {
    const response = await apiClient.delete(
      `/PurchaseReturn/PurchaseReturnDetailDelete/${purchaseReturnDetailId}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error deleting purchase return line:", error);
    return checkApiResponse(error);
  }
}

// Saves the return date and reason.
export async function updatePurchaseReturnInfo(payload) {
  try {
    const response = await apiClient.put(
      "/PurchaseReturn/PurchaseReturnInfoUpdate",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error updating purchase return date and reason:", error);
    return checkApiResponse(error);
  }
}

// Saves refund details, round-off and remarks. Returns the new totals.
export async function updatePurchaseReturnRefund(payload) {
  try {
    const response = await apiClient.put(
      "/PurchaseReturn/PurchaseReturnMasterUpdate",
      payload,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error updating purchase return refund:", error);
    return checkApiResponse(error);
  }
}

export async function deletePurchaseReturn(purchaseReturnMasterId) {
  try {
    const response = await apiClient.delete(
      `/PurchaseReturn/PurchaseReturnMasterDelete/${purchaseReturnMasterId}`,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error deleting purchase return:", error);
    return checkApiResponse(error);
  }
}

// Saves a whole return: the header, each line, then the refund.
// If a step fails, the unfinished return is deleted so that trying again doesn't create a second one.
export async function savePurchaseReturn({ header, lines, refund }) {
  const created = await createPurchaseReturn(header);
  const { purchaseReturnMasterId, purchaseReturnNo } = created;
  try {
    for (const line of lines) {
      await addPurchaseReturnLine({ purchaseReturnMasterId, ...line });
    }
    await updatePurchaseReturnRefund({ purchaseReturnMasterId, ...refund });
  } catch (error) {
    try {
      await deletePurchaseReturn(purchaseReturnMasterId);
    } catch {
      throw new Error(
        `${getApiError(error)} Return ${purchaseReturnNo} may be incomplete. Check it in the list before trying again.`,
      );
    }
    throw error;
  }
  return created;
}

// Saves the changes to a return. The saved lines are read first, so trying again after an error is safe.
// The server never lets the refund exceed the total, so the order matters:
// lines that add to the total, then the refund, then lines that reduce the total.
export async function updatePurchaseReturn(
  purchaseReturnMasterId,
  { header, lines, refund },
) {
  const savedLines = await getPurchaseReturnDetails(purchaseReturnMasterId);
  const newLines = lines.filter(
    (line) =>
      !savedLines.some((saved) => saved.purchaseDetailId === line.purchaseDetailId),
  );
  const changedLines = savedLines
    .map((saved) => ({
      saved,
      quantity:
        lines.find((line) => line.purchaseDetailId === saved.purchaseDetailId)
          ?.quantity || 0,
    }))
    .filter(({ saved, quantity }) => quantity !== saved.quantity);
  const updateLine = ({ saved, quantity }) =>
    updatePurchaseReturnLine({
      purchaseReturnDetailId: saved.purchaseReturnDetailId,
      quantity,
      remarks: saved.remarks || null,
    });

  await updatePurchaseReturnInfo({ purchaseReturnMasterId, ...header });
  for (const line of newLines) {
    await addPurchaseReturnLine({ purchaseReturnMasterId, ...line });
  }
  for (const line of changedLines) {
    if (line.quantity > line.saved.quantity) await updateLine(line);
  }
  await updatePurchaseReturnRefund({ purchaseReturnMasterId, ...refund });
  for (const line of changedLines) {
    if (line.quantity === 0)
      await deletePurchaseReturnLine(line.saved.purchaseReturnDetailId);
    else if (line.quantity < line.saved.quantity) await updateLine(line);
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

async function getProductPage(params) {
  const response = await apiClient.get("/Product/GetProduct", { params });
  return checkApiResponse(response);
}

// Every matching product. The API returns at most 100 per page.
export async function getProducts(search, includeInactive = false) {
  try {
    return await fetchAllPages(getProductPage, { search, includeInactive });
  } catch (error) {
    console.error("Error fetching products:", error);
    return checkApiResponse(error);
  }
}

export async function createProduct(payload) {
  try {
    const response = await apiClient.post("/Product/ProductInsert", payload);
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
      ? await apiClient.put("/Product/ProductUpdate", {
          ...payload,
          productId: Number(id),
        })
      : await apiClient.post("/Product/ProductInsert", payload);
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error saving product:", error);
    return checkApiResponse(error);
  }
}

export async function deleteProduct(id) {
  try {
    const response = await apiClient.delete(`/Product/ProductDelete/${id}`);
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error deleting product:", error);
    return checkApiResponse(error);
  }
}
