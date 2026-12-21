export const productCategories = [
  "TV & Entertainment",
  "Audio & Radio",
  "Power & Lighting",
] as const;

export type ProductCategory = (typeof productCategories)[number];

export type ProductMedia = {
  type: "image" | "video";
  url: string;
};

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  image: string;
  media: ProductMedia[];
  isNewArrival: boolean;
  badge?: string;
};

function isProductMedia(value: unknown): value is ProductMedia {
  if (typeof value !== "object" || value === null) return false;
  const media = value as Record<string, unknown>;
  return (
    (media.type === "image" || media.type === "video") &&
    typeof media.url === "string"
  );
}

export function isProductCategory(value: unknown): value is ProductCategory {
  return (
    typeof value === "string" &&
    (productCategories as readonly string[]).includes(value)
  );
}

export function isProduct(value: unknown): value is Product {
  if (typeof value !== "object" || value === null) return false;

  const product = value as Record<string, unknown>;
  return (
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    isProductCategory(product.category) &&
    typeof product.description === "string" &&
    typeof product.price === "number" &&
    Number.isSafeInteger(product.price) &&
    typeof product.image === "string" &&
    Array.isArray(product.media) &&
    product.media.every(isProductMedia) &&
    typeof product.isNewArrival === "boolean" &&
    (product.badge === undefined || typeof product.badge === "string")
  );
}

export function isProductList(value: unknown): value is Product[] {
  return Array.isArray(value) && value.every(isProduct);
}
