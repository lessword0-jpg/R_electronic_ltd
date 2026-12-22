"use client";

import { useCallback, useState } from "react";
import type { Product } from "@/lib/product-types";
import { ProductForm } from "./product-form";

const priceFormatter = new Intl.NumberFormat("en-RW", {
  style: "currency",
  currency: "RWF",
  maximumFractionDigits: 0,
});

export function ProductStudio({
  products,
  catalogError,
}: {
  products: Product[];
  catalogError: string;
}) {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const selectedProduct =
    products.find((product) => product.id === selectedProductId) ?? null;
  const clearSelection = useCallback(() => setSelectedProductId(null), []);

  return (
    <div className="admin-workspace-grid">
      <section className="admin-panel admin-product-panel">
        <div className="admin-panel-heading">
          <div>
            <span className="admin-step-label">CATALOG EDITOR</span>
            <h2>{selectedProduct ? "Edit product" : "Add a product"}</h2>
            <p>
              {selectedProduct
                ? `Update ${selectedProduct.name}, its arrival status, and product media.`
                : "Complete the details, add media, and publish it to the store."}
            </p>
          </div>
          <span className="admin-panel-mark">{selectedProduct ? "02" : "01"}</span>
        </div>
        <ProductForm
          key={selectedProduct?.id ?? "new-product"}
          product={selectedProduct}
          onSaved={clearSelection}
        />
      </section>
      <section className="admin-panel admin-catalog">
        <div className="admin-panel-heading">
          <div>
            <span className="admin-step-label">LIVE INVENTORY</span>
            <h2>Current products</h2>
          </div>
          <span className="admin-count-pill">{catalogError ? "—" : products.length}</span>
        </div>
        {catalogError ? (
          <p className="admin-catalog-empty">
            Products will appear here once the catalog connection is restored.
          </p>
        ) : products.length > 0 ? (
          <ul>
            {products.map((product) => (
              <li
                className={selectedProductId === product.id ? "is-editing" : ""}
                key={product.id}
              >
                <div
                  className="admin-catalog-image"
                  role="img"
                  aria-label={`${product.name} product image`}
                  style={{ backgroundImage: `url("${product.image}")` }}
                />
                <div className="admin-catalog-details">
                  <strong>{product.name}</strong>
                  <span>{product.category}</span>
                  {product.isNewArrival && (
                    <span className="admin-arrival-label">New arrival</span>
                  )}
                  <span className="admin-catalog-description">{product.description}</span>
                  {product.media.length > 1 && (
                    <span>{product.media.length - 1} additional media item(s)</span>
                  )}
                </div>
                <strong className="admin-catalog-price">
                  {priceFormatter.format(product.price)}
                </strong>
                <button
                  className="admin-edit-button"
                  type="button"
                  onClick={() => setSelectedProductId(product.id)}
                  aria-pressed={selectedProductId === product.id}
                  aria-label={`Edit ${product.name}`}
                >
                  {selectedProductId === product.id ? "Editing" : "Edit"}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-catalog-empty">
            No products yet. Add your first product using the editor.
          </p>
        )}
      </section>
    </div>
  );
}
