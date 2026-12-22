"use client";

import { useActionState, useRef, useState } from "react";
import { productCategories, type Product } from "@/lib/product-types";
import { saveProduct } from "./actions";
import type { ProductFormState } from "./product-form-state";

const initialState: ProductFormState = { status: "idle", message: "" };

export function ProductForm({
  product,
  onSaved,
}: {
  product: Product | null;
  onSaved: () => void;
}) {
  const [image, setImage] = useState(product?.image ?? "");
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    async (previousState: ProductFormState, formData: FormData) => {
      const result = await saveProduct(previousState, formData);
      if (result.status === "success") {
        formRef.current?.reset();
        setImage("");
        onSaved();
      }
      return result;
    },
    initialState,
  );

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
      {product && <input type="hidden" name="productId" value={product.id} />}
      <label>
        Product name
        <input
          name="name"
          type="text"
          maxLength={120}
          defaultValue={product?.name ?? ""}
          required
        />
      </label>
      <div className="admin-form-row">
        <label>
          Category
          <select
            name="category"
            defaultValue={product?.category ?? productCategories[0]}
            required
          >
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
            defaultValue={product?.price ?? ""}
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
          defaultValue={product?.description ?? ""}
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
          defaultValue={product?.media.slice(1).map((media) => media.url).join("\n") ?? ""}
          placeholder="Add one HTTPS URL per line. Direct .mp4, .webm, or .ogg links are shown as videos."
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
          <input
            name="badge"
            type="text"
            maxLength={40}
            defaultValue={product?.badge ?? ""}
            placeholder="Optional, e.g. Bestseller"
          />
        </label>
      </div>
      <label className="admin-checkbox-label">
        <input
          name="isNewArrival"
          type="checkbox"
          defaultChecked={product?.isNewArrival ?? false}
        />
        Show this product in New Arrivals
      </label>
      <div className="admin-form-actions">
        <button className="button button-primary admin-submit" type="submit" disabled={isPending}>
          {isPending
            ? "Saving product..."
            : product
              ? "Save changes"
              : "Add product"}
        </button>
        {product && (
          <button
            className="admin-cancel-edit"
            type="button"
            onClick={onSaved}
            disabled={isPending}
          >
            Cancel
          </button>
        )}
      </div>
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
