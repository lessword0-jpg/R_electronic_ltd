import Link from "next/link";
import { hasClerkConfiguration, requireAdmin } from "@/lib/auth";
import { invalidDatabaseUrlMessage } from "@/lib/database";
import { getProducts } from "@/lib/products";
import { AdminNavigation } from "./admin-navigation";
import { ProductForm } from "./product-form";

export const dynamic = "force-dynamic";

const priceFormatter = new Intl.NumberFormat("en-RW", {
  style: "currency",
  currency: "RWF",
  maximumFractionDigits: 0,
});

export default async function AdminPage() {
  if (!hasClerkConfiguration()) {
    return (
      <main className="admin-page">
        <section className="admin-panel setup-notice">
          <p className="eyebrow">Admin setup</p>
          <h1>Admin access is not configured yet</h1>
          <p>
            Add the Clerk environment variables and complete the setup described in
            the README before managing products.
          </p>
          <Link className="button button-primary" href="/">
            Return to the storefront
          </Link>
        </section>
      </main>
    );
  }

  await requireAdmin();

  let products: Awaited<ReturnType<typeof getProducts>> = [];
  let catalogError = "";
  try {
    products = await getProducts();
  } catch (error) {
    console.error("Unable to load products for the admin page.", error);
    catalogError =
      error instanceof Error && error.message === invalidDatabaseUrlMessage
        ? "DATABASE_URL is not a valid PostgreSQL URL. Copy the full Neon connection string into .env.local and restart the app."
        : "Products could not be loaded. Check the Neon connection and apply the latest database/schema.sql.";
  }

  return (
    <main className="admin-page">
      <AdminNavigation activePage="products" />
      <div className="admin-dashboard">
        <div className="admin-page-heading">
          <div>
            <p className="admin-breadcrumb">Workspace <span>/</span> Products</p>
            <h1>Product studio</h1>
            <p className="admin-intro">
              Build and maintain the products customers see in your storefront.
            </p>
          </div>
          <span className={`admin-connection-pill ${catalogError ? "is-warning" : ""}`}>
            <span />
            {catalogError ? "Catalog needs attention" : "Catalog connected"}
          </span>
        </div>
        <section className="admin-stats" aria-label="Product catalog summary">
          <article className="admin-stat-card">
            <span className="admin-stat-icon">P</span>
            <div>
              <span>Catalog products</span>
              <strong>{catalogError ? "—" : products.length}</strong>
            </div>
          </article>
          <article className="admin-stat-card">
            <span className="admin-stat-icon is-lime">N</span>
            <div>
              <span>New arrivals</span>
              <strong>
                {catalogError ? "—" : products.filter((product) => product.isNewArrival).length}
              </strong>
            </div>
          </article>
          <article className="admin-stat-card">
            <span className="admin-stat-icon is-violet">M</span>
            <div>
              <span>Photos & videos</span>
              <strong>
                {catalogError
                  ? "—"
                  : products.reduce((total, product) => total + product.media.length, 0)}
              </strong>
            </div>
          </article>
        </section>
        {catalogError && (
          <p className="admin-form-message error admin-database-alert" role="alert">
            {catalogError}
          </p>
        )}
        <div className="admin-workspace-grid">
          <section className="admin-panel admin-product-panel">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-step-label">CATALOG EDITOR</span>
                <h2>Add a product</h2>
                <p>Complete the details, add media, and publish it to the store.</p>
              </div>
              <span className="admin-panel-mark">01</span>
            </div>
            <ProductForm />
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
              <li key={product.id}>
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
                  <span>{product.description}</span>
                  {product.media.length > 1 && (
                    <span>{product.media.length - 1} additional media item(s)</span>
                  )}
                </div>
                <strong className="admin-catalog-price">
                  {priceFormatter.format(product.price)}
                </strong>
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
      </div>
    </main>
  );
}
