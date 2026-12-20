"use server";

import { revalidatePath } from "next/cache";
import { getDatabase } from "@/lib/database";
import { isProductCategory } from "@/lib/product-types";
import { requireAdmin } from "@/lib/auth";
import type { ProductFormState } from "./product-form-state";

function isAllowedImageSource(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export async function createProduct(
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const category = formData.get("category");
  const description = String(formData.get("description") ?? "").trim();
  const rawPrice = String(formData.get("price") ?? "").trim();
  const image = String(formData.get("image") ?? "").trim();
  const badge = String(formData.get("badge") ?? "").trim();
  const price = Number(rawPrice);

  if (!name || name.length > 120) {
    return { status: "error", message: "Enter a product name up to 120 characters." };
  }
  if (!isProductCategory(category)) {
    return { status: "error", message: "Choose a valid product category." };
  }
  if (!description || description.length > 600) {
    return { status: "error", message: "Enter product details up to 600 characters." };
  }
  if (!Number.isSafeInteger(price) || price < 1 || price > 2147483647) {
    return { status: "error", message: "Enter a whole-number price greater than zero." };
  }
  if (
    image.length > 2048 ||
    !isAllowedImageSource(image)
  ) {
    return {
      status: "error",
      message: "Enter an HTTPS image URL or a path beginning with /.",
    };
  }
  if (badge.length > 40) {
    return { status: "error", message: "Keep the product label under 40 characters." };
  }

  try {
    const sql = getDatabase();
    await sql`
      INSERT INTO products (id, name, category, description, price, image_url, badge)
      VALUES (
        ${crypto.randomUUID()},
        ${name},
        ${category},
        ${description},
        ${price},
        ${image},
        ${badge || null}
      )
    `;
  } catch (error) {
    console.error("Unable to create product.", error);
    return {
      status: "error",
      message: "The product could not be saved. Check the database configuration and try again.",
    };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { status: "success", message: "Product added to the catalog." };
}
