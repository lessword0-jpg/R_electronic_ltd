import Image from "next/image";
import Link from "next/link";
import { AccountControls } from "@/app/account-controls";

type AdminPage = "products" | "orders";

export function AdminNavigation({ activePage }: { activePage: AdminPage }) {
  return (
    <header className="admin-topbar">
      <Link href="/admin" className="admin-brand">
        <Image src="/romeo-emblem.png" alt="" width={42} height={42} />
        <span>
          <strong>
            Romeo <em>Admin</em>
          </strong>
          <small>Store workspace</small>
        </span>
      </Link>
      <nav className="admin-main-nav" aria-label="Admin navigation">
        <Link
          href="/admin"
          className={activePage === "products" ? "active" : ""}
          aria-current={activePage === "products" ? "page" : undefined}
        >
          Products
        </Link>
        <Link
          href="/admin/orders"
          className={activePage === "orders" ? "active" : ""}
          aria-current={activePage === "orders" ? "page" : undefined}
        >
          Orders
        </Link>
      </nav>
      <div className="admin-topbar-actions">
        <Link href="/" className="admin-store-link">
          View storefront <span aria-hidden="true">↗</span>
        </Link>
        <AccountControls accountLabel="Account" adminLabel="Admin" />
      </div>
    </header>
  );
}
