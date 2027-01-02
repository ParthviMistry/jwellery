import { getImageUrl } from "@/utils/common";

export const money = (value, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

// Shows paise when there are any, so that a list of amounts adds up.
export const exactMoney = (value, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(Number(value || 0)) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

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
