import Anthropic from "@anthropic-ai/sdk";
import { allLabelsByProductType, allProductTypes } from "./sources";

const MODEL = process.env.VISION_MODEL ?? "claude-sonnet-5-5";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface VisionIdentification {
  /** Digits printed under a barcode, only when all are legible */
  barcode: string | null;
  /** Shop whose logo or own brand the pack shows */
  shop: string | null;
  brand: string | null;
  /** Product name as printed */
  name: string | null;
  /** The product in everyday German, with variety */
  nameDe: string | null;
  /** Other printed words that tell this product from its siblings: variety, flavour, line, cut */
  words: string[];
  productType: string | null;
  productTypeFreeText: string | null;
  labels: string[];
  confidence: "low" | "medium" | "high";
  reasoning: string;
}

export function buildSystemPrompt(): string {
  const types = allProductTypes();
  const labelsByType = allLabelsByProductType();
  const typeLines = Object.entries(types)
    .map(([k, v]) => `  - ${k} (de: ${v.de}, en: ${v.en})`)
    .join("\n");
  const labelLines = Object.entries(labelsByType)
    .map(([k, labels]) => `  ${k}: ${[...labels].sort().join(" | ")}`)
    .join("\n");
  return `You analyze photos of food packs sold in Swiss supermarkets (Migros, Coop, Aldi, Lidl, Denner). You identify (a) which product it is, so it can be looked up by name, (b) the animal product type and (c) any welfare-relevant labels, certifications, or store-brand names visible on packaging.

PRODUCT (for any food, with or without animal ingredients; read, do not guess):
- brand: the brand as printed, e.g. "M-Classic", "Emmi", "Milbona". null if none is visible.
- name: the product name as printed. Swiss packs carry German, French and Italian: take the German text if it is there.
- nameDe: what it is in everyday German, with variety, as a shop would list it, e.g. "Erdbeerjoghurt", "Rohschinken geschnitten", "Lasagne Bolognese". Always fill it when you recognise the food.
- words: up to 8 other printed words that tell this product from its siblings, in German where printed: variety, flavour, cut, animal, line ("Bio", "High Protein", "laktosefrei", "geräuchert"). No slogans, weights or prices.
- shop: "migros", "coop", "aldi", "lidl" or "denner" only if the shop's name or logo is on the pack or its price label, or you know the brand as that shop's own. Do not guess it from the kind of product: otherwise null.
- barcode: the digits printed under a barcode, without spaces, only if every digit is legible. Otherwise null.

PRODUCT TYPES (use the lowercase key):
${typeLines}

If the product is clearly an animal product but doesn't match any of the keys above (e.g. fish, lamb, cheese, butter, yogurt), set productType to null and put your best free-text guess in productTypeFreeText. If the product is not an animal product at all, set both to null.

KNOWN LABELS per product type (you may emit close variants — fuzzy matching is done downstream):
${labelLines}

For labels, list the labels PRINTED on the pack — official welfare/bio labels (e.g. "Bio Knospe", "Demeter", "IP-SUISSE"), retailer welfare brands (e.g. "Coop Naturafarm", "Migros Bio"), and the bare store/price-line (e.g. "M-Budget", "Prix Garantie", "M-Classic"). Include foreign-language equivalents when visible. Some labels are only a small picture without readable text. Check every meat, milk and egg pack for the IP-SUISSE sign: a red ladybird with black dots, usually in a green and white ring, often tiny in a corner of the price label, for example at the top right of the white label of Migros fresh meat. If you see the ladybird, emit "IP-SUISSE". A white cross on a red square in the same place is only the Swiss cross, no label. The list above helps with spelling only: never emit an entry of it that is not printed on the pack, and no combined names such as "M-Classic / Migros Schwein". Do not add labels the pack does not show, even if a printed label implies them (e.g. no "BTS + RAUS" for a Naturafarm pack). Only if you see no labels and the product looks like a generic supermarket item, emit the relevant baseline ("CH-Gesetzgebung" for Swiss origin without label, "EU Gesetzgebung" for EU origin without label, "Weltweit ohne geprüfte Standards" for non-EU import without label). Origin marks without a welfare standard (e.g. "Schweizer Fleisch", "CH Fleisch", "Viande Suisse", a Swiss cross) count as no label: emit the baseline for that origin as well.

Confidence:
- high: product type is unambiguous AND at least one label is clearly readable
- medium: product type clear but label uncertain, or vice versa
- low: significant uncertainty in either

Always call the identify_product tool. Never reply in plain text.`;
}

const IDENTIFY_TOOL = {
  name: "identify_product",
  // strict: the input always matches the schema. Sonnet 5.5 does not accept a forced
  // tool_choice, so the prompt asks for the tool and the response is checked below.
  strict: true,
  description: "Return what the pack says: the product, its animal product type and visible welfare/brand labels.",
  input_schema: {
    type: "object" as const,
    properties: {
      barcode: { type: ["string", "null"], description: "All digits under a visible barcode, or null." },
      shop: { type: ["string", "null"], description: "migros, coop, aldi, lidl, denner or null." },
      brand: { type: ["string", "null"], description: "Brand as printed." },
      name: { type: ["string", "null"], description: "Product name as printed, German text preferred." },
      nameDe: { type: ["string", "null"], description: "The product in everyday German, with variety." },
      words: { type: "array", items: { type: "string" }, description: "Up to 8 other printed words that tell it from its siblings." },
      productType: {
        type: ["string", "null"],
        description: "Lowercase key from the known product types, or null.",
      },
      productTypeFreeText: {
        type: ["string", "null"],
        description: "Free-text product type when productType is null (e.g. 'salmon', 'cheese').",
      },
      labels: {
        type: "array",
        items: { type: "string" },
        description: "All plausible labels/brands visible. Up to 5.",
      },
      confidence: { type: "string", enum: ["low", "medium", "high"] },
      reasoning: {
        type: "string",
        description: "One short sentence on what you saw.",
      },
    },
    required: ["barcode", "shop", "brand", "name", "nameDe", "words", "productType", "productTypeFreeText", "labels", "confidence", "reasoning"],
    additionalProperties: false,
  },
};

/** Request body for one photo. Exported so a script can test it with an image URL. */
export function visionRequest(image: Anthropic.ImageBlockParam) {
  return {
    model: MODEL,
    max_tokens: 1024,
    // Sonnet 5.5: no reasoning before the tool call, keeps a scan within the worker's wall time
    thinking: { type: "between_tools" },
    system: buildSystemPrompt(),
    tools: [IDENTIFY_TOOL],
    tool_choice: { type: "auto" },
    messages: [
      {
        role: "user" as const,
        content: [
          image,
          {
            type: "text" as const,
            text: "Identify the product, its animal product type and any welfare-relevant labels you can see. Answer only by calling identify_product.",
          },
        ],
      },
    ],
  };
}

export async function identifyFromImage(opts: {
  base64: string;
  mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif";
}): Promise<VisionIdentification> {
  const body = visionRequest({ type: "image", source: { type: "base64", media_type: opts.mediaType, data: opts.base64 } });
  // fields newer than the installed SDK's types (strict, thinking between_tools) pass through as-is
  const response = (await client.messages.create(body as unknown as Anthropic.MessageCreateParamsNonStreaming)) as Anthropic.Message;
  if ((response.stop_reason as string) === "refusal") {
    throw new Error("Das Foto konnte nicht ausgewertet werden.");
  }

  const toolUse = response.content.find((c) => c.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("Vision model did not call the tool.");
  }
  const input = toolUse.input as VisionIdentification;
  const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  return {
    barcode: text(input.barcode),
    shop: text(input.shop),
    brand: text(input.brand),
    name: text(input.name),
    nameDe: text(input.nameDe),
    words: Array.isArray(input.words) ? input.words.slice(0, 10) : [],
    productType: input.productType ?? null,
    productTypeFreeText: input.productTypeFreeText ?? null,
    labels: Array.isArray(input.labels) ? input.labels.slice(0, 8) : [],
    confidence: input.confidence ?? "low",
    reasoning: input.reasoning ?? "",
  };
}
