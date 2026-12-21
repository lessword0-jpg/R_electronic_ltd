"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { productCategories } from "@/lib/product-types";
import { createProduct } from "./actions";
import type { ProductFormState } from "./product-form-state";

const initialState: ProductFormState = { status: "idle", message: "" };

export function ProductForm() {
  const [image, setImage] = useState("");
  const [state, formAction, isPending] = useActionState(
    async (previousState: ProductFormState, formData: FormData) => {
      const result = await createProduct(previousState, formData);
      if (result.status === "success") setImage("");
      return result;
    },
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  let previewImage: string | undefined;
  if (image.startsWith("/") && !image.startsWith("//")) {
    previewImage = image;
  } else {
    try {
      if (new URL(image).protocol === "https:") previewImage = image;
    } catch {
      previewImage = undefined;
    }
  }

  return (
    <form ref={formRef} action={formAction} className="admin-product-form">
      <label>
        Product name
        <input name="name" type="text" maxLength={120} required />
      </label>
      <div className="admin-form-row">
        <label>
          Category
          <select name="category" defaultValue={productCategories[0]} required>
            {productCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label>
          Price (RWF)
          <input
            name="price"
            type="number"
            min="1"
            max="2147483647"
            step="1"
            required
          />
        </label>
      </div>
      <label>
        Product details
        <textarea
          name="description"
          rows={4}
          maxLength={600}
          required
          placeholder="Describe the product's key features and uses."
        />
      </label>
      <label>
        Main product photo
        <input
          name="image"
          type="text"
          maxLength={2048}
          value={image}
          onChange={(event) => setImage(event.target.value)}
          placeholder="Paste an HTTPS image URL or /image.jpg"
          required
        />
      </label>
      <label>
        Additional photos or videos
        <textarea
          name="additionalMedia"
          rows={4}
          maxLength={20480}
          placeholder={"Add one HTTPS URL per line. Direct .mp4, .webm, or .ogg links are shown as videos."}
        />
      </label>
      <div className="admin-image-preview">
        <div
          className="admin-image-preview-photo"
          role={previewImage ? "img" : undefined}
          aria-label={previewImage ? "Product image preview" : undefined}
          style={previewImage ? { backgroundImage: `url("${previewImage}")` } : undefined}
        >
          {!previewImage && <span>Image preview</span>}
        </div>
        <label>
          Product label
          <input name="badge" type="text" maxLength={40} placeholder="Optional, e.g. Bestseller" />
        </label>
      </div>
      <label className="admin-checkbox-label">
        <input name="isNewArrival" type="checkbox" />
        Show this product in New Arrivals
      </label>
      <button className="button button-primary admin-submit" type="submit" disabled={isPending}>
        {isPending ? "Saving product..." : "Add product"}
      </button>
      {state.message && (
        <p
          className={`admin-form-message ${state.status}`}
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
