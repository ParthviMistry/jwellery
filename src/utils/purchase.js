export const toMoney = (value) => Number(value || 0).toFixed(2);

// The bill date is a calendar day stored at midnight UTC. Read it as local so it never shifts by a day.
export const getBillDay = (purchase) =>
  `${purchase.billDate.slice(0, 10)}T00:00:00`;

export const blankLine = {
  productId: "",
  quantity: "1",
  unitPrice: "",
  discountType: "percentage",
  discount: "0",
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
    discount: String(
      byPercentage ? line.discountPercentage : line.discountAmount,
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

export function getLineError(form) {
  if (!form.productId) return "Select a product.";
  if (!(Number(form.quantity) > 0))
    return "Quantity must be greater than zero.";
  if (form.unitPrice === "" || !(Number(form.unitPrice) >= 0))
    return "Enter a valid unit price.";
  if (!(Number(form.discount || 0) >= 0) || !(Number(form.taxAmount || 0) >= 0))
    return "Discount and tax can't be negative.";
  if (form.discountType === "percentage" && Number(form.discount) > 100)
    return "Discount can't be more than 100%.";
  const { subTotal, discount } = getLineAmounts(form);
  if (discount > subTotal)
    return "Discount can't be more than the line amount.";
  return "";
}
