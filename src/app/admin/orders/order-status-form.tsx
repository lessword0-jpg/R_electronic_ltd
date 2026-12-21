"use client";

import { useActionState } from "react";
import { orderStatuses, type OrderStatus } from "@/lib/order-types";
import {
  updateOrderStatus,
  type OrderStatusFormState,
} from "./actions";

const initialState: OrderStatusFormState = { status: "idle", message: "" };

export function OrderStatusForm({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) {
  const [state, formAction, isPending] = useActionState(
    updateOrderStatus,
    initialState,
  );

  return (
    <form action={formAction} className="order-status-form">
      <input type="hidden" name="orderId" value={orderId} />
      <label>
        Status
        <select name="status" defaultValue={status}>
          {orderStatuses.map((orderStatus) => (
            <option key={orderStatus} value={orderStatus}>
              {orderStatus.charAt(0).toUpperCase() + orderStatus.slice(1)}
            </option>
          ))}
        </select>
      </label>
      <button className="button button-primary" type="submit" disabled={isPending}>
        {isPending ? "Saving..." : "Update"}
      </button>
      {state.message && (
        <span
          className={`admin-form-message ${state.status}`}
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </span>
      )}
    </form>
  );
}
