export const money = (value, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export const FALLBACK_PRODUCT_IMAGE = "/fallback-product.svg";

export const productImage = (p) =>
  p?.images?.[0] || p?.image || FALLBACK_PRODUCT_IMAGE;

export const cleanList = (data) =>
  Array.isArray(data) ? data : data?.items || data?.data || [];

export function normalize(p, i = 0) {
  return {
    ...p,
    id: p.id ?? p.productId ?? `api-${i}`,
    sku: p.sku || "",
    name: p.name || p.productName || "Untitled piece",
    category: p.category || p.categoryName || p.productType || "Jewellery",
    material: p.material || "Fine finish",
    price: Number(p.price ?? p.unitPrice ?? 0),
    unitPrice: Number(p.unitPrice ?? p.price ?? 0),
    weight: Number(p.weight || 0),
    stockQuantity: Number(p.stockQuantity || 0),
    images: Array.isArray(p.images) ? p.images : [],
    description:
      p.description || "A considered piece from the Regnor collection.",
    isActive: p.isActive !== false,
  };
}
