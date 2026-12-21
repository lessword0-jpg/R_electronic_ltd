import "server-only";

import { getDatabase } from "@/lib/database";
import type { Product, ProductMedia } from "@/lib/product-types";
import { isProductCategory } from "@/lib/product-types";

function mapProduct(row: Record<string, unknown>, additionalMedia: ProductMedia[]): Product {
  const price = typeof row.price === "number" ? row.price : Number(row.price);
  if (
    typeof row.id !== "string" ||
    typeof row.name !== "string" ||
    !isProductCategory(row.category) ||
    typeof row.description !== "string" ||
    !Number.isSafeInteger(price) ||
    price <= 0 ||
    typeof row.image !== "string" ||
    typeof row.is_new_arrival !== "boolean" ||
    (row.badge !== null && row.badge !== undefined && typeof row.badge !== "string")
  ) {
    throw new Error("The product database returned a row with an invalid shape.");
  }

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    price,
    image: row.image,
    media: [{ type: "image", url: row.image }, ...additionalMedia],
    isNewArrival: row.is_new_arrival,
    ...(typeof row.badge === "string" ? { badge: row.badge } : {}),
  };
}

export async function getProducts(): Promise<Product[]> {
  const sql = getDatabase();
  const rows = await sql`
    SELECT id, name, category, description, price, image_url AS image, is_new_arrival, badge
    FROM products
    ORDER BY created_at DESC
  `;

  const mediaRows = await sql`
    SELECT product_id, media_type AS type, media_url AS url
    FROM product_media
    ORDER BY product_id, position, id
  `;
  const mediaByProduct = new Map<string, ProductMedia[]>();

  for (const row of mediaRows) {
    if (
      typeof row.product_id !== "string" ||
      (row.type !== "image" && row.type !== "video") ||
      typeof row.url !== "string"
    ) {
      throw new Error("The product media database returned a row with an invalid shape.");
    }
    const media = mediaByProduct.get(row.product_id) ?? [];
    media.push({ type: row.type, url: row.url });
    mediaByProduct.set(row.product_id, media);
  }

  return rows.map((row) =>
    mapProduct(
      row,
      typeof row.id === "string" ? mediaByProduct.get(row.id) ?? [] : [],
    ),
  );
}
