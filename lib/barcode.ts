// Reads a barcode in the browser: the phone's own reader where it has one, else zxing (loaded only then).
import { validBarcode } from "./products";

interface NativeDetector {
  detect(image: ImageBitmapSource): Promise<{ rawValue: string }[]>;
}

export async function readBarcode(image: ImageData): Promise<string | null> {
  const Native = (globalThis as { BarcodeDetector?: new (o: { formats: string[] }) => NativeDetector }).BarcodeDetector;
  if (Native) {
    try {
      const found = await new Native({ formats: ["ean_13", "ean_8", "upc_a"] }).detect(image);
      const code = found.map((f) => f.rawValue).find(validBarcode);
      if (code) return code;
    } catch {
      // not every browser that has the reader knows these formats
    }
  }
  try {
    const { prepareZXingModule, readBarcodes } = await import("zxing-wasm/reader");
    const wasm = new URL("zxing-wasm/reader/zxing_reader.wasm", import.meta.url).href;
    prepareZXingModule({ overrides: { locateFile: (path: string, prefix: string) => (path.endsWith(".wasm") ? wasm : prefix + path) } });
    const found = await readBarcodes(image, { formats: ["EAN13", "EAN8", "UPCA"], tryHarder: true });
    return found.filter((f) => f.isValid).map((f) => f.text).find(validBarcode) ?? null;
  } catch {
    return null; // without a barcode the front of the pack decides
  }
}
