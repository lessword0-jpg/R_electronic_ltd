import Link from "next/link";
import { hasClerkConfiguration, requireAdmin } from "@/lib/auth";
import { invalidDatabaseUrlMessage } from "@/lib/database";
import { getProducts } from "@/lib/products";
import { AdminNavigation } from "./admin-navigation";
import { ProductStudio } from "./product-studio";

export const dynamic = "force-dynamic";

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
        <ProductStudio products={products} catalogError={catalogError} />
      </div>
    </main>
  );
}
