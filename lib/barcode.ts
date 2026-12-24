// Reads barcodes in the browser: the phone's own reader where it has one, else zxing (loaded only then).
import { validBarcode } from "./products";

interface NativeDetector {
  detect(image: ImageBitmapSource): Promise<{ rawValue: string }[]>;
}
type NativeClass = new (o: { formats: string[] }) => NativeDetector;

// both are made once: the open camera asks several times a second
let native: NativeDetector | null | undefined;
function nativeReader(): NativeDetector | null {
  if (native === undefined) {
    try {
      const Native = (globalThis as { BarcodeDetector?: NativeClass }).BarcodeDetector;
      native = Native ? new Native({ formats: ["ean_13", "ean_8", "upc_a"] }) : null;
    } catch {
      native = null; // not every browser that has the reader knows these formats
    }
  }
  return native;
}
let zxing: Promise<typeof import("zxing-wasm/reader")> | null = null;
function zxingReader() {
  zxing ??= import("zxing-wasm/reader").then((z) => {
    const wasm = new URL("zxing-wasm/reader/zxing_reader.wasm", import.meta.url).href;
    z.prepareZXingModule({ overrides: { locateFile: (path: string, prefix: string) => (path.endsWith(".wasm") ? wasm : prefix + path) } });
    return z;
  });
  // a failed download is tried again
  zxing.catch(() => (zxing = null));
  return zxing;
}

/** Every different valid barcode in the picture */
export async function readBarcodes(image: ImageData): Promise<string[]> {
  const valid = (codes: string[]) => [...new Set(codes.filter(validBarcode))];
  const own = nativeReader();
  if (own) {
    try {
      const codes = valid((await own.detect(image)).map((f) => f.rawValue));
      if (codes.length) return codes;
    } catch {
      native = null;
    }
  }
  try {
    const found = await (await zxingReader()).readBarcodes(image, { formats: ["EAN13", "EAN8", "UPCA"], tryHarder: true });
    return valid(found.filter((f) => f.isValid).map((f) => f.text));
  } catch {
    return []; // without a barcode the front of the pack decides
  }
}

/** The barcode of a photo; none when several are in it (a price label beside the pack): then the pack decides. */
export async function readBarcode(image: ImageData): Promise<string | null> {
  const codes = await readBarcodes(image);
  return codes.length === 1 ? codes[0] : null;
}
