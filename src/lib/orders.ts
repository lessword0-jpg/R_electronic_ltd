import "server-only";

import { getDatabase } from "@/lib/database";
import {
  orderStatuses,
  type CustomerOrder,
  type OrderStatus,
} from "@/lib/order-types";

function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && orderStatuses.includes(value as OrderStatus);
}

function toIsoDate(value: unknown) {
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    throw new Error("The order database returned an invalid date.");
  }
  return date.toISOString();
}

export async function getOrders(): Promise<CustomerOrder[]> {
  const sql = getDatabase();
  const rows = await sql`
    SELECT
      recent.id,
      recent.customer_name,
      recent.customer_phone,
      recent.total_amount,
      recent.status,
      recent.created_at,
      item.product_id,
      item.product_name,
      item.unit_price,
      item.quantity
    FROM (
      SELECT id, customer_name, customer_phone, total_amount, status, created_at
      FROM orders
      ORDER BY created_at DESC
      LIMIT 100
    ) AS recent
    LEFT JOIN order_items AS item ON item.order_id = recent.id
    ORDER BY recent.created_at DESC, item.id
  `;

  const orders = new Map<string, CustomerOrder>();
  for (const row of rows) {
    const totalAmount =
      typeof row.total_amount === "number"
        ? row.total_amount
        : Number(row.total_amount);
    if (
      typeof row.id !== "string" ||
      typeof row.customer_name !== "string" ||
      typeof row.customer_phone !== "string" ||
      !Number.isSafeInteger(totalAmount) ||
      !isOrderStatus(row.status)
    ) {
      throw new Error("The order database returned an invalid order.");
    }

    let order = orders.get(row.id);
    if (!order) {
      order = {
        id: row.id,
        customerName: row.customer_name,
        customerPhone: row.customer_phone,
        totalAmount,
        status: row.status,
        createdAt: toIsoDate(row.created_at),
        items: [],
      };
      orders.set(row.id, order);
    }

    if (
      typeof row.product_id === "string" &&
      typeof row.product_name === "string"
    ) {
      const unitPrice =
        typeof row.unit_price === "number" ? row.unit_price : Number(row.unit_price);
      const quantity =
        typeof row.quantity === "number" ? row.quantity : Number(row.quantity);
      if (
        !Number.isSafeInteger(unitPrice) ||
        unitPrice < 1 ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1
      ) {
        throw new Error("The order database returned an invalid order item.");
      }
      order.items.push({
        productId: row.product_id,
        productName: row.product_name,
        unitPrice,
        quantity,
      });
    }
  }

  return [...orders.values()];
}
