import { NextResponse } from "next/server";
import { getProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "The live product database is not configured." },
      { status: 503 },
    );
  }

  try {
    const products = await getProducts();
    return NextResponse.json(products, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Unable to load the public product catalog.", error);
    return NextResponse.json(
      { error: "Unable to load products from the database." },
      { status: 500 },
    );
  }
}
