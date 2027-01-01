// The pages of the app, drawn on the phone (components/Live.tsx). scripts/build_app.mjs points these at the copies it makes.
import Start from "../app/page";
import Scan from "../app/scan/page";
import Quellen from "../app/quellen/page";
import Overall from "../app/rangliste/page";
import Group from "../app/rangliste/[gruppe]/page";
import Store from "../app/[store]/page";
import Ranking from "../app/[store]/[category]/page";
import type { ComponentType } from "react";

const views = { start: Start, scan: Scan, quellen: Quellen, overall: Overall, group: Group, store: Store, ranking: Ranking };
export default views as unknown as Record<keyof typeof views, ComponentType<{ params?: Record<string, string> }>>;
