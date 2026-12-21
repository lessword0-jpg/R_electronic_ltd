"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getDatabase } from "@/lib/database";
import { orderStatuses, type OrderStatus } from "@/lib/order-types";

export type OrderStatusFormState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function updateOrderStatus(
  _previousState: OrderStatusFormState,
  formData: FormData,
): Promise<OrderStatusFormState> {
  await requireAdmin();

  const orderId = String(formData.get("orderId") ?? "");
  const statusValue = formData.get("status");
  if (
    !orderId ||
    typeof statusValue !== "string" ||
    !orderStatuses.includes(statusValue as OrderStatus)
  ) {
    return { status: "error", message: "Choose a valid order status." };
  }

  try {
    const sql = getDatabase();
    const updated = await sql`
      UPDATE orders
      SET status = ${statusValue}, updated_at = NOW()
      WHERE id = ${orderId}
      RETURNING id
    `;
    if (updated.length === 0) {
      return { status: "error", message: "That order could not be found." };
    }
  } catch (error) {
    console.error("Unable to update order status.", error);
    return { status: "error", message: "The order status could not be updated." };
  }

  revalidatePath("/admin/orders");
  return { status: "success", message: "Order status updated." };
}
