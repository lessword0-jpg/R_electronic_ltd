import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/database";

export const dynamic = "force-dynamic";

type RequestedItem = {
  productId: string;
  quantity: number;
};

type OrderSubmission = {
  customerName: string;
  customerPhone: string;
  items: RequestedItem[];
};

type PricedItem = RequestedItem & {
  productName: string;
  unitPrice: number;
};

function parseSubmission(value: unknown): OrderSubmission | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;

  const record = value as Record<string, unknown>;
  const customerName =
    typeof record.customerName === "string" ? record.customerName.trim() : "";
  const customerPhone =
    typeof record.customerPhone === "string" ? record.customerPhone.trim() : "";

  if (
    !customerName ||
    customerName.length > 120 ||
    customerPhone.length < 7 ||
    customerPhone.length > 40 ||
    !Array.isArray(record.items) ||
    record.items.length < 1 ||
    record.items.length > 25
  ) {
    return null;
  }

  const items: RequestedItem[] = [];
  const productIds = new Set<string>();

  for (const item of record.items) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) return null;
    const itemRecord = item as Record<string, unknown>;
    if (
      typeof itemRecord.productId !== "string" ||
      itemRecord.productId.length > 120 ||
      !Number.isSafeInteger(itemRecord.quantity) ||
      Number(itemRecord.quantity) < 1 ||
      Number(itemRecord.quantity) > 99 ||
      productIds.has(itemRecord.productId)
    ) {
      return null;
    }

    productIds.add(itemRecord.productId);
    items.push({
      productId: itemRecord.productId,
      quantity: Number(itemRecord.quantity),
    });
  }

  return { customerName, customerPhone, items };
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "Online ordering is temporarily unavailable." },
      { status: 503 },
    );
  }

  let submittedValue: unknown;
  try {
    submittedValue = await request.json();
  } catch {
    return NextResponse.json({ error: "The order details were invalid." }, { status: 400 });
  }

  const submission = parseSubmission(submittedValue);
  if (!submission) {
    return NextResponse.json(
      { error: "Enter your name, a valid phone number, and at least one product." },
      { status: 400 },
    );
  }

  try {
    const sql = getDatabase();
    const requestedItemsJson = JSON.stringify(
      submission.items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
      })),
    );
    const productRows = await sql`
      SELECT products.id, products.name, products.price, requested.quantity
      FROM jsonb_to_recordset(${requestedItemsJson}::jsonb)
        AS requested(product_id TEXT, quantity INTEGER)
      JOIN products ON products.id = requested.product_id
    `;

    if (productRows.length !== submission.items.length) {
      return NextResponse.json(
        { error: "One or more products are no longer available. Refresh the catalog and try again." },
        { status: 400 },
      );
    }

    const pricedItems: PricedItem[] = [];
    for (const row of productRows) {
      const unitPrice = typeof row.price === "number" ? row.price : Number(row.price);
      if (
        typeof row.id !== "string" ||
        typeof row.name !== "string" ||
        !Number.isSafeInteger(unitPrice) ||
        unitPrice < 1 ||
        !Number.isSafeInteger(row.quantity)
      ) {
        throw new Error("The product database returned invalid order pricing data.");
      }

      pricedItems.push({
        productId: row.id,
        productName: row.name,
        unitPrice,
        quantity: Number(row.quantity),
      });
    }

    const totalAmount = pricedItems.reduce(
      (total, item) => total + item.unitPrice * item.quantity,
      0,
    );
    if (!Number.isSafeInteger(totalAmount) || totalAmount < 1) {
      return NextResponse.json({ error: "The order total is invalid." }, { status: 400 });
    }

    const orderId = crypto.randomUUID();
    const queries = [
      sql`
        INSERT INTO orders (id, customer_name, customer_phone, total_amount)
        VALUES (
          ${orderId},
          ${submission.customerName},
          ${submission.customerPhone},
          ${totalAmount}
        )
      `,
      ...pricedItems.map(
        (item) => sql`
          INSERT INTO order_items (
            id, order_id, product_id, product_name, unit_price, quantity
          )
          VALUES (
            ${crypto.randomUUID()},
            ${orderId},
            ${item.productId},
            ${item.productName},
            ${item.unitPrice},
            ${item.quantity}
          )
        `,
      ),
    ];
    await sql.transaction(queries);

    return NextResponse.json({ orderId, totalAmount }, { status: 201 });
  } catch (error) {
    console.error("Unable to save customer order.", error);
    return NextResponse.json(
      { error: "Your order could not be saved. Please try again or contact the store." },
      { status: 500 },
    );
  }
}
