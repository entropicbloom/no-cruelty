// Reads barcodes in the browser: the phone's own reader where it has one, else zxing (loaded only then).
import { validBarcode } from "./products";

interface NativeDetector {
  detect(image: ImageBitmapSource): Promise<{ rawValue: string; format: string }[]>;
}
type NativeClass = new (o: { formats: string[] }) => NativeDetector;

// both are made once: the open camera asks several times a second
let native: NativeDetector | null | undefined;
function nativeReader(): NativeDetector | null {
  if (native === undefined) {
    try {
      const Native = (globalThis as { BarcodeDetector?: NativeClass }).BarcodeDetector;
      native = Native ? new Native({ formats: ["ean_13", "ean_8", "upc_a", "data_matrix"] }) : null;
    } catch {
      native = null; // not every browser that has the reader knows these formats
    }
  }
  return native;
}
let zxing: Promise<typeof import("zxing-wasm/reader")> | null = null;
let retryAt = 0;
let loaded = false;
function zxingReader() {
  if (!zxing) {
    if (Date.now() < retryAt) return Promise.reject(new Error("reader not loaded yet"));
    zxing = import("zxing-wasm/reader").then(async (z) => {
      const wasm = new URL("zxing-wasm/reader/zxing_reader.wasm", import.meta.url).href;
      try {
        // loaded here and not with the first picture, so that a failure is noticed
        await z.prepareZXingModule({ overrides: { locateFile: (path: string, prefix: string) => (path.endsWith(".wasm") ? wasm : prefix + path) }, fireImmediately: true });
      } catch (e) {
        z.purgeZXingModule(); // it would keep the failure
        throw e;
      }
      loaded = true;
      return z;
    });
    // no reception for a moment, common in shops: try again soon, not with every frame
    zxing.catch(() => {
      zxing = null;
      retryAt = Date.now() + 1500;
    });
  }
  return zxing;
}

/** Loads zxing ahead, for the version that works without a network */
export const loadReader = (): Promise<unknown> => zxingReader();

/** How long a picture may take: a reader that never answers must not hold up the scan. */
const NATIVE_MS = 1500, ZXING_MS = 6000;
const LATE = Symbol("late");
/** The answer of `p`, or `LATE`. A later answer or failure of `p` is ignored. */
function within<T>(p: Promise<T>, ms: number): Promise<T | typeof LATE> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([p, new Promise<typeof LATE>((done) => (timer = setTimeout(() => done(LATE), ms)))]).finally(() => clearTimeout(timer));
}
/** The read of zxing that is running. A photo waits for it; the camera, which asks again anyway, goes on without it */
let running: Promise<unknown> | null = null;

/**
 * The article number in a code. The square codes on fresh fish and meat (GS1 DataMatrix) hold it after the mark 01, with 14 digits,
 * then batch, date, weight and price. Written as under a barcode, so that a pack with both has one number. Other square codes hold none.
 */
export function articleNumber(format: string, text: string): string {
  if (!/^data_?matrix$/i.test(format)) return text;
  const digits = /^(?:\]d2)?\x1d?(?:01|\(01\))(\d{14})/.exec(text)?.[1] ?? "";
  return digits.replace(/^000000(?=\d{8}$)|^0/, "");
}

/** Every different valid barcode in the picture */
export async function readBarcodes(image: ImageData, wait = false): Promise<string[]> {
  const valid = (codes: string[]) => [...new Set(codes.filter(validBarcode))];
  const own = nativeReader();
  if (own) {
    try {
      const answer = await within(own.detect(image), NATIVE_MS);
      // one that does not answer is not asked again
      if (answer === LATE) native = null;
      else {
        const codes = valid(answer.map((f) => articleNumber(f.format, f.rawValue)));
        if (codes.length) return codes;
      }
    } catch {
      native = null;
    }
  }
  const until = Date.now() + ZXING_MS;
  if (running && (!wait || (await within(running, ZXING_MS)) === LATE)) return [];
  // loading goes on after the time is up, for the next picture
  const read = zxingReader().then((z) => z.readBarcodes(image, { formats: ["EAN13", "EAN8", "UPCA", "DataMatrix"], tryHarder: true }));
  const mine: Promise<unknown> = read.catch(() => {}).finally(() => running === mine && (running = null));
  running = mine;
  try {
    const found = await within(read, until - Date.now());
    return found === LATE ? [] : valid(found.filter((f) => f.isValid).map((f) => articleNumber(f.format, f.text)));
  } catch {
    return []; // without a barcode the front of the pack decides
  }
}

/** zxing misses some sharp codes until the picture is turned a little; the order tries the angles that helped first */
const TILTS = [5, 10], TILT_MS = 1500;

/**
 * The barcode of a photo; none when several are in it (a price label beside the pack): then the pack decides.
 * Without any code in the photo it is tried turned (`turn`). A turned picture can give a wrong number with a right
 * check digit, so a code counts only when two angles read it.
 */
export async function readBarcode(image: ImageData, turn?: (degrees: number) => Promise<ImageData>): Promise<string | null> {
  const codes = await readBarcodes(image, true);
  // not while zxing is missing: every try would wait for it again
  if (codes.length || !turn || !loaded) return codes.length === 1 ? codes[0] : null;
  const once = new Set<string>(), twice = new Set<string>(), until = Date.now() + TILT_MS;
  for (const degrees of TILTS) {
    if (twice.size || Date.now() > until) break;
    for (const code of await readBarcodes(await turn(degrees), true)) (once.has(code) ? twice : once).add(code);
  }
  return twice.size === 1 ? [...twice][0] : null;
}
