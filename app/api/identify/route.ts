import { NextRequest, NextResponse } from "next/server";
import { identifyFromImage } from "@/lib/vision";
import { allProductTypes, lookup } from "@/lib/sources";
import { database, foreign, later, forApps, preflight } from "@/lib/miss-route";
import { READS_PER_DAY, mayRead, purgeDaily } from "@/lib/misses-db";
import type { IdentifyResult } from "@/lib/types";

export const runtime = "edge";

async function post(req: NextRequest): Promise<NextResponse<IdentifyResult | { error: string }>> {
  if (foreign(req)) return NextResponse.json({ error: "Nicht erlaubt" }, { status: 403 });
  // sent photos past their time go with the next scan
  const db = database();
  if (db) later(purgeDaily(db, new Date().toISOString().slice(0, 10)));
  try {
    const body = await req.json();
    const dataUrl: string | undefined = body?.image;
    if (!dataUrl || typeof dataUrl !== "string") {
      return NextResponse.json({ error: "Missing 'image' (data URL)" }, { status: 400 });
    }
    const m = dataUrl.match(/^data:(image\/(jpeg|png|webp|gif));base64,(.+)$/);
    if (!m) {
      return NextResponse.json({ error: "Image must be a base64 data URL" }, { status: 400 });
    }
    const mediaType = m[1] as "image/jpeg" | "image/png" | "image/webp" | "image/gif";
    const base64 = m[3];

    if (!(await mayRead(db, "photo", new Date().toISOString().slice(0, 10), READS_PER_DAY))) return NextResponse.json({ error: "limit" }, { status: 429 });

    const vision = await identifyFromImage({ base64, mediaType });
    const matches = lookup({
      productType: vision.productType,
      candidateLabels: vision.labels,
    });

    const types = allProductTypes();
    const { barcode, shop, brand, name, nameDe, words, labels } = vision;
    const result: IdentifyResult = {
      pack: { barcode, shop, brand, name, nameDe, words, labels },
      productType: vision.productType,
      productTypeDe: vision.productType ? types[vision.productType]?.de ?? null : vision.productTypeFreeText,
      detectedLabels: vision.labels,
      confidence: vision.confidence,
      matches,
      notes: vision.reasoning,
    };
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Das Foto konnte nicht ausgewertet werden." }, { status: 500 });
  }
}

export const POST = forApps(post);
export const OPTIONS = preflight;
