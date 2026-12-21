import { requireAdmin } from "@/lib/auth";
import { invalidDatabaseUrlMessage } from "@/lib/database";
import { getOrders } from "@/lib/orders";
import { AdminNavigation } from "../admin-navigation";
import { OrderStatusForm } from "./order-status-form";

export const dynamic = "force-dynamic";

const priceFormatter = new Intl.NumberFormat("en-RW", {
  style: "currency",
  currency: "RWF",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-RW", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function AdminOrdersPage() {
  await requireAdmin();

  let orders: Awaited<ReturnType<typeof getOrders>> = [];
  let loadError = "";
  try {
    orders = await getOrders();
  } catch (error) {
    console.error("Unable to load customer orders for the admin page.", error);
    loadError =
      error instanceof Error && error.message === invalidDatabaseUrlMessage
        ? "DATABASE_URL is not a valid PostgreSQL URL. Copy the full Neon connection string into .env.local and restart the app."
        : "Orders could not be loaded. Confirm the Neon connection and apply the latest database/schema.sql.";
  }

  return (
    <main className="admin-page">
      <AdminNavigation activePage="orders" />
      <div className="admin-dashboard">
        <div className="admin-page-heading">
          <div>
            <p className="admin-breadcrumb">Workspace <span>/</span> Orders</p>
            <h1>Orders overview</h1>
            <p className="admin-intro">
              Review customer requests, follow up, and keep each order’s status up to date.
            </p>
          </div>
          <span className="admin-count-pill">{loadError ? "—" : orders.length} recent</span>
        </div>
        <section className="admin-stats" aria-label="Order summary">
          <article className="admin-stat-card">
            <span className="admin-stat-icon">O</span>
            <div>
              <span>Total orders</span>
              <strong>{loadError ? "—" : orders.length}</strong>
            </div>
          </article>
          <article className="admin-stat-card">
            <span className="admin-stat-icon is-amber">P</span>
            <div>
              <span>Pending</span>
              <strong>
                {loadError ? "—" : orders.filter((order) => order.status === "pending").length}
              </strong>
            </div>
          </article>
          <article className="admin-stat-card">
            <span className="admin-stat-icon is-lime">✓</span>
            <div>
              <span>Completed</span>
              <strong>
                {loadError ? "—" : orders.filter((order) => order.status === "completed").length}
              </strong>
            </div>
          </article>
        </section>
        <section className="admin-panel admin-orders">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-step-label">ORDER MANAGEMENT</span>
              <h2>Recent orders</h2>
              <p>Up to the latest 100 online orders.</p>
            </div>
          </div>
        {loadError ? (
          <p className="admin-form-message error admin-database-alert" role="alert">
            {loadError}
          </p>
        ) : orders.length ? (
          <ul className="admin-order-list">
            {orders.map((order) => (
              <li key={order.id} className="admin-order-card">
                <div className="admin-order-heading">
                  <div>
                    <strong>Order {order.id.slice(0, 8).toUpperCase()}</strong>
                    <span>{dateFormatter.format(new Date(order.createdAt))}</span>
                  </div>
                  <div className="admin-order-total">
                    <span className={`admin-order-badge status-${order.status}`}>
                      {order.status}
                    </span>
                    <strong>{priceFormatter.format(order.totalAmount)}</strong>
                  </div>
                </div>
                <div className="admin-order-customer">
                  <div>
                    <strong>{order.customerName}</strong>
                    <a href={`tel:${order.customerPhone}`}>{order.customerPhone}</a>
                  </div>
                  <a className="admin-call-link" href={`tel:${order.customerPhone}`}>
                    Call customer
                  </a>
                </div>
                <ul className="admin-order-items">
                  {order.items.map((item) => (
                    <li key={`${order.id}-${item.productId}`}>
                      <span>
                        {item.quantity} × {item.productName}
                      </span>
                      <span>
                        {priceFormatter.format(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <OrderStatusForm orderId={order.id} status={order.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-orders-empty">
            No online orders yet. Orders customers place through the storefront
            will appear here.
          </p>
        )}
        </section>
      </div>
    </main>
  );
}
