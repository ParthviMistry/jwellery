export const toMoney = (value) => Number(value || 0).toFixed(2);

// The bill date is a calendar day stored at midnight UTC. Read it as local so it never shifts by a day.
export const getBillDay = (purchase) =>
  `${purchase.billDate.slice(0, 10)}T00:00:00`;

export const blankBill = { supplierId: "", billNo: "", billDate: "" };

export function validateBill(bill) {
  const errors = {};
  if (!bill.supplierId) errors.supplierId = "Select a supplier.";
  if (!bill.billNo.trim()) errors.billNo = "Enter the bill number.";
  if (!bill.billDate) errors.billDate = "Select the bill date.";
  return errors;
}

export const blankPayment = {
  roundOff: "0",
  paidAmount: "0",
  paymentMethod: "",
  paymentDescription: "",
  remarks: "",
};

// total is the final amount, including the round-off.
export function validatePayment(payment, total) {
  const errors = {};
  const paidAmount = Number(payment.paidAmount || 0);
  if (total < 0) errors.roundOff = "The final total can't be negative.";
  if (paidAmount < 0) errors.paidAmount = "The paid amount can't be negative.";
  // Allow for floating-point error only: the server compares exact amounts.
  else if (paidAmount > 0 && paidAmount > total + 1e-6)
    errors.paidAmount = "The paid amount can't be more than the total.";
  if (paidAmount > 0 && !payment.paymentMethod)
    errors.paymentMethod = "Select a payment method.";
  return errors;
}

// discount holds the value the user typed, and discountType says which of the two discount fields it was typed in.
export const blankLine = {
  productId: "",
  quantity: "1",
  unitPrice: "",
  discountType: "percentage",
  discount: "",
  taxAmount: "0",
  remarks: "",
};

// Percentages are typed with at most two decimals. Anything else was worked out from a fixed amount.
function isPercentageDiscount({
  subTotal,
  discountPercentage,
  discountAmount,
}) {
  const hundredths = discountPercentage * 100;
  return (
    Math.abs(hundredths - Math.round(hundredths)) < 1e-9 &&
    Math.abs((subTotal * discountPercentage) / 100 - discountAmount) < 1e-6
  );
}

export function toLineForm(line) {
  const byPercentage = isPercentageDiscount(line);
  return {
    productId: String(line.productId),
    quantity: String(line.quantity),
    unitPrice: String(line.unitPrice),
    discountType: byPercentage ? "percentage" : "amount",
    // No discount shows as empty fields.
    discount: String(
      (byPercentage ? line.discountPercentage : line.discountAmount) || "",
    ),
    taxAmount: String(line.taxAmount),
    remarks: line.remarks || "",
  };
}

// The API accepts a percentage or an amount, never both.
export function toLinePayload(form) {
  const discount = Number(form.discount || 0);
  return {
    productId: Number(form.productId),
    quantity: Number(form.quantity),
    unitPrice: Number(form.unitPrice),
    discountPercentage: form.discountType === "percentage" ? discount : 0,
    discountAmount: form.discountType === "amount" ? discount : 0,
    taxAmount: Number(form.taxAmount || 0),
    remarks: form.remarks.trim() || null,
  };
}

// Preview only. The server calculates the stored amounts.
export function getLineAmounts(form) {
  const line = toLinePayload(form);
  const subTotal = line.quantity * line.unitPrice || 0;
  const discount =
    line.discountAmount || (subTotal * line.discountPercentage) / 100;
  return { subTotal, discount, total: subTotal - discount + line.taxAmount };
}

// Values of the two linked discount fields: the typed one as it is, the other worked out from it.
export function getDiscountFields(form) {
  const { subTotal, discount } = getLineAmounts(form);
  const show = (value) =>
    form.discount === "" ? "" : String(Number(value.toFixed(2)));
  return form.discountType === "percentage"
    ? { percentage: form.discount, amount: show(discount) }
    : {
        percentage: show(subTotal > 0 ? (discount / subTotal) * 100 : 0),
        amount: form.discount,
      };
}

// Keeps a typed discount between zero and the whole subtotal.
export function limitDiscount(form, discountType, value) {
  if (value === "") return value;
  if (Number(value) < 0) return "0";
  const { subTotal } = getLineAmounts(form);
  // Without a quantity and price there is no amount to compare with.
  const limit = discountType === "percentage" ? 100 : subTotal || Infinity;
  return Number(value) > limit
    ? String(Math.floor(limit * 100 + 1e-6) / 100)
    : value;
}

export function validateLine(form) {
  const errors = {};
  if (!form.productId) errors.productId = "Select a product.";
  if (!(Number(form.quantity) > 0))
    errors.quantity = "Quantity must be greater than zero.";
  if (form.unitPrice === "") errors.unitPrice = "Enter the unit price.";
  else if (!(Number(form.unitPrice) >= 0))
    errors.unitPrice = "The unit price can't be negative.";
  if (!(Number(form.taxAmount || 0) >= 0))
    errors.taxAmount = "Tax can't be negative.";

  const { subTotal, discount } = getLineAmounts(form);
  if (!(Number(form.discount || 0) >= 0))
    errors.discount = "Discount can't be negative.";
  else if (form.discountType === "percentage" && Number(form.discount) > 100)
    errors.discount = "Discount can't be more than 100%.";
  // Without a valid quantity and price there is no amount to compare with.
  else if (!errors.quantity && !errors.unitPrice && discount > subTotal)
    errors.discount = "Discount can't be more than the subtotal.";
  return errors;
}
