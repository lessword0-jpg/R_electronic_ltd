"use server";

import { revalidatePath } from "next/cache";
import { getDatabase, invalidDatabaseUrlMessage } from "@/lib/database";
import { isProductCategory } from "@/lib/product-types";
import { requireAdmin } from "@/lib/auth";
import type { ProductFormState } from "./product-form-state";
import type { ProductMedia } from "@/lib/product-types";

function isAllowedMediaSource(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function getMediaType(value: string): ProductMedia["type"] {
  const path = value.startsWith("/")
    ? value.split(/[?#]/, 1)[0]
    : new URL(value).pathname;
  return /\.(mp4|webm|ogg)$/i.test(path) ? "video" : "image";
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
  const additionalMedia = String(formData.get("additionalMedia") ?? "")
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter(Boolean);
  const badge = String(formData.get("badge") ?? "").trim();
  const isNewArrival = formData.get("isNewArrival") === "on";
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
    !isAllowedMediaSource(image) ||
    getMediaType(image) !== "image"
  ) {
    return {
      status: "error",
      message: "Enter an HTTPS image URL or a path beginning with / for the main photo.",
    };
  }
  if (additionalMedia.length > 10) {
    return { status: "error", message: "Add no more than 10 additional photos or videos." };
  }
  if (
    additionalMedia.some(
      (url) => url.length > 2048 || !isAllowedMediaSource(url),
    )
  ) {
    return {
      status: "error",
      message: "Each additional media URL must be HTTPS or a path beginning with /.",
    };
  }
  let media: ProductMedia[];
  try {
    media = additionalMedia.map((url) => ({ type: getMediaType(url), url }));
  } catch (error) {
    console.error("Unable to determine product media types.", error);
    return { status: "error", message: "One of the product media URLs is invalid." };
  }
  if (badge.length > 40) {
    return { status: "error", message: "Keep the product label under 40 characters." };
  }

  try {
    const sql = getDatabase();
    const productId = crypto.randomUUID();
    const queries = [
      sql`
        INSERT INTO products (
          id, name, category, description, price, image_url, is_new_arrival, badge
        )
        VALUES (
          ${productId},
          ${name},
          ${category},
          ${description},
          ${price},
          ${image},
          ${isNewArrival},
          ${badge || (isNewArrival ? "New arrival" : null)}
        )
      `,
      ...media.map(
        (item, index) => sql`
          INSERT INTO product_media (id, product_id, media_type, media_url, position)
          VALUES (${crypto.randomUUID()}, ${productId}, ${item.type}, ${item.url}, ${index})
        `,
      ),
    ];
    await sql.transaction(queries);
  } catch (error) {
    console.error("Unable to create product.", error);
    return {
      status: "error",
      message:
        error instanceof Error && error.message === invalidDatabaseUrlMessage
          ? "DATABASE_URL must be the full Neon PostgreSQL connection URL."
          : "The product could not be saved. Check the Neon connection and database schema.",
    };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { status: "success", message: "Product added to the catalog." };
}
