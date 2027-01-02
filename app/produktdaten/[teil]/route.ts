// The data of the product pages as fixed files, /produktdaten/<last two characters of the id>.json
import { PARTS, partData } from "@/lib/product";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => PARTS.map((teil) => ({ teil: `${teil}.json` }));

export const GET = (_: Request, { params }: { params: { teil: string } }) => Response.json(partData(params.teil.slice(0, 2)));
