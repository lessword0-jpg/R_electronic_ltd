"use client";

import { useActionState, useEffect, useRef } from "react";
import { productCategories } from "@/lib/product-types";
import { createProduct } from "./actions";
import type { ProductFormState } from "./product-form-state";

const initialState: ProductFormState = { status: "idle", message: "" };

export function ProductForm() {
  const [state, formAction, isPending] = useActionState(createProduct, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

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
        Product image
        <input
          name="image"
          type="text"
          maxLength={2048}
          placeholder="https://... or /product-image.jpg"
          required
        />
      </label>
      <label>
        Optional label
        <input name="badge" type="text" maxLength={40} placeholder="New arrival" />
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
