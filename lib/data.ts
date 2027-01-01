/** One part of the barcode names (public/strichcodes), null when it cannot be loaded. In the app a newer one from the server stands in. */
export async function codeNames(part: string): Promise<Record<string, [string, string, 1?]> | null> {
  // asked of process.env right here, so that the website's build leaves the app's part out
  const newer = process.env.NEXT_PUBLIC_APP ? await (await import("./app-data")).stored(`strichcodes/${part}.json`) : undefined;
  if (newer) return JSON.parse(newer);
  const res = await fetch(`/strichcodes/${part}.json`);
  return res.ok ? res.json() : null;
}
