import "server-only";

import { getDatabase } from "@/lib/database";
import type { Product } from "@/lib/product-types";
import { isProductCategory } from "@/lib/product-types";

function mapProduct(row: Record<string, unknown>): Product {
  const price = typeof row.price === "number" ? row.price : Number(row.price);
  if (
    typeof row.id !== "string" ||
    typeof row.name !== "string" ||
    !isProductCategory(row.category) ||
    typeof row.description !== "string" ||
    !Number.isSafeInteger(price) ||
    price <= 0 ||
    typeof row.image !== "string" ||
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
    ...(typeof row.badge === "string" ? { badge: row.badge } : {}),
  };
}

export async function getProducts(): Promise<Product[]> {
  const sql = getDatabase();
  const rows = await sql`
    SELECT id, name, category, description, price, image_url AS image, badge
    FROM products
    ORDER BY created_at DESC
  `;

  return rows.map((row) => mapProduct(row));
}
