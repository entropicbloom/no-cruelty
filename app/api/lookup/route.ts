import { NextRequest, NextResponse } from "next/server";
import { allProductTypes, lookup } from "@/lib/sources";
import type { IdentifyResult } from "@/lib/types";

export const runtime = "edge";

export async function POST(req: NextRequest): Promise<NextResponse<IdentifyResult | { error: string }>> {
  try {
    const body = await req.json();
    const productType: string | null = body?.productType ?? null;
    const label: string | null = body?.label ?? null;
    if (!productType || !label) {
      return NextResponse.json({ error: "productType and label are required" }, { status: 400 });
    }
    const matches = lookup({ productType, candidateLabels: [label] });
    const types = allProductTypes();
    return NextResponse.json({
      productType,
      productTypeDe: types[productType]?.de ?? productType,
      detectedLabels: [label],
      confidence: "high",
      matches,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
