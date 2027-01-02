import { currencies } from "@/config/currencies";
import { getImageUrl } from "@/utils/common";

// "rupees" is the amount as stored. It is converted to the chosen currency.
function formatMoney(rupees, currency, digits) {
  const { rupees: rate, locale } = currencies[currency];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number(rupees || 0) / rate);
}

export const money = (rupees, currency = "INR") =>
  formatMoney(rupees, currency, currencies[currency].digits);

// Shows paise when there are any, so that a list of amounts adds up.
export const exactMoney = (rupees, currency = "INR") =>
  formatMoney(
    rupees,
    currency,
    Number.isInteger(Number(rupees || 0)) ? currencies[currency].digits : 2,
  );

// Converts the rupee amounts inside a sentence, such as the coupon messages from the API.
export const convertAmounts = (text, currency = "INR") =>
  text.replace(/₹(\d[\d,]*(?:\.\d+)?)/g, (_, amount) =>
    exactMoney(amount.replaceAll(",", ""), currency),
  );

export const FALLBACK_PRODUCT_IMAGE = "/fallback-product.svg";

export const productImage = (p) =>
  p?.images?.[0] || p?.image || FALLBACK_PRODUCT_IMAGE;

export const cleanList = (data) =>
  Array.isArray(data) ? data : data?.items || data?.data || [];

// Describes the metal for customers, e.g. "18K Yellow Gold". Returns "" when none is set.
export function getMetalLabel({ metalCarat, metalColor, metalType }) {
  // "Yellow Gold" already says gold, so the type is only added when the color leaves it out.
  const colorHasType =
    metalColor &&
    metalType &&
    metalColor.toLowerCase().includes(metalType.toLowerCase());
  return [metalCarat, metalColor, !colorHasType && metalType]
    .filter(Boolean)
    .join(" ");
}

export function normalize(p, i = 0) {
  return {
    ...p,
    id: p.id ?? p.productId ?? `api-${i}`,
    sku: p.sku || "",
    name: p.name || p.productName || "Untitled piece",
    category: p.category || p.categoryName || p.productType || "Jewellery",
    // "metal" is what the shop filters by, and "material" is what customers read.
    metal: p.metalType || p.material || "",
    material: getMetalLabel(p) || p.material || "Fine finish",
    price: Number(p.price ?? p.unitPrice ?? 0),
    unitPrice: Number(p.unitPrice ?? p.price ?? 0),
    weight: Number(p.weight || 0),
    stockQuantity: Number(p.stockQuantity || 0),
    images: Array.isArray(p.images) ? p.images.map(getImageUrl) : [],
    description:
      p.description || "A considered piece from the Regnor collection.",
    isActive: p.isActive !== false,
  };
}
