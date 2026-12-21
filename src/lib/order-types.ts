export const orderStatuses = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof orderStatuses)[number];

export type OrderItem = {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
};

export type CustomerOrder = {
  id: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
};
