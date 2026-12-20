import Link from "next/link";
import { AccountControls } from "@/app/account-controls";
import { hasClerkConfiguration, requireAdmin } from "@/lib/auth";
import { getProducts } from "@/lib/products";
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
      "Products could not be loaded. Check DATABASE_URL and confirm that the database schema has been applied.";
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <Link href="/" className="admin-back-link">
          ← Storefront
        </Link>
        <AccountControls accountLabel="Account" adminLabel="Admin" />
      </header>
      <section className="admin-panel">
        <p className="eyebrow">Romeo Electronic Ltd</p>
        <h1>Product management</h1>
        <p className="admin-intro">
          Add products to the live catalog. Only the account assigned the admin role
          in Clerk can make changes.
        </p>
        <ProductForm />
      </section>
      <section className="admin-panel admin-catalog">
        <h2>Current products</h2>
        {catalogError ? (
          <p className="admin-form-message error" role="alert">
            {catalogError}
          </p>
        ) : products.length > 0 ? (
          <ul>
            {products.map((product) => (
              <li key={product.id}>
                <span>{product.name}</span>
                <strong>{priceFormatter.format(product.price)}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p>No products have been added to the database yet.</p>
        )}
      </section>
    </main>
  );
}
