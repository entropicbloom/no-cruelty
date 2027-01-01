// The pages of the iOS and Android app as fixed files in out-app/: `npm run app` (this, then `cap sync`).
// Built from a copy without what only the server does (API routes, middleware, sitemap), so that the website's build stays as it is.
// TW_SERVER: another server than tierwohlcheck.ch, for tests.
import { execFileSync } from "node:child_process";
import { cpSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { writeAppData } from "./app_data.mjs";

const root = join(import.meta.dirname, ".."), work = join(root, ".app-build"), out = join(root, process.env.TW_APP_OUT || "out-app");
const server = process.env.TW_SERVER ?? "https://tierwohlcheck.ch";
/** not in the app: server routes, what is for search engines and agents, what only the website's home screen version uses */
const LEFT_OUT = /^(app\/(api|sitemap\.ts|robots\.ts)|public\/(.*\.md|llms\.txt|recherche|daten|sw\.js|version\.json|manifest\.webmanifest|og-image\.png))($|\/)/;

/**
 * In the copy, each page that shows data becomes an empty shell that draws it on the phone (components/Live.tsx), so that
 * newer data counts everywhere. The shells cover every group and sort of the app, also those without entries so far.
 */
function drawOnThePhone(work) {
  const shell = (dir, page, params = "") => {
    const folder = join(work, "app", dir);
    renameSync(join(folder, "page.tsx"), join(folder, "view.tsx"));
    writeFileSync(
      join(folder, "page.tsx"),
      `import Live from "@/components/Live";\n${params}export default function Page(props: { params?: Record<string, string> }) {\n  return <Live page="${page}" params={props.params} />;\n}\n`,
    );
  };
  const fixed = (imports, list) => `${imports}export const dynamicParams = false;\nexport const generateStaticParams = () => ${list};\n`;
  const base = `import { CATEGORIES, STORES } from "@/lib/base";\n`;
  shell("", "start");
  shell("scan", "scan");
  shell("quellen", "quellen");
  shell("rangliste", "overall");
  shell("[store]", "store", fixed(base, "STORES.map((s) => ({ store: s.id }))"));
  shell("[store]/[category]", "ranking", fixed(base, "STORES.flatMap((s) => CATEGORIES.flatMap((c) => [c.id, ...(c.sorts ?? []).map((x) => x.id)]).map((category) => ({ store: s.id, category })))"));
  shell("rangliste/[gruppe]", "group", fixed(`${base}import { slugOf } from "@/lib/overall";\n`, "CATEGORIES.map((c) => ({ gruppe: slugOf(c) }))"));
  const views = join(work, "lib/app-views.ts");
  writeFileSync(views, readFileSync(views, "utf8").replaceAll('/page";', '/view";'));
}

rmSync(work, { recursive: true, force: true });
try {
  for (const part of ["app", "components", "lib", "data", "research", "public", "package.json", "next.config.js", "tsconfig.json", "postcss.config.js", "tailwind.config.ts"])
    cpSync(join(root, part), join(work, part), { recursive: true, filter: (from) => !LEFT_OUT.test(relative(root, from).split(sep).join("/")) });
  writeAppData(work);
  drawOnThePhone(work);
  execFileSync(process.execPath, [join(root, "node_modules/next/dist/bin/next"), "build"], { cwd: work, stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_APP: "1", NEXT_PUBLIC_SERVER: server, TW_DIST: "" } });
  rmSync(out, { recursive: true, force: true });
  renameSync(join(work, "out"), out);
} finally {
  rmSync(work, { recursive: true, force: true });
}

// The web view of the app answers an address without a file ending, say /coop/, with the start page (iOS and Android alike).
// The start page then opens that page's own file, and that file puts the address back before anything reads it.
const pages = readdirSync(out, { recursive: true }).map(String).filter((f) => f.endsWith(".html"));
const known = pages.filter((f) => f.endsWith("/index.html")).map((f) => `/${f.slice(0, -10)}`);
const fromStart = `<script>!function(){var p=location.pathname;if(p==="/"||p==="/index.html")return;var q=p.slice(-1)==="/"?p:p+"/";location.replace(${JSON.stringify(known)}.indexOf(q)<0?"/":q+"index.html"+location.search+location.hash)}()</script>`;
const own = `<script>!function(){var p=location.pathname;if(/.\\/index\\.html$/.test(p))history.replaceState(history.state,"",p.slice(0,-10)+location.search+location.hash)}()</script>`;
for (const f of pages) {
  const file = join(out, f), html = readFileSync(file, "utf8");
  if (!html.includes("<head>")) throw new Error(`no <head> in ${f}`);
  writeFileSync(file, html.replace("<head>", () => `<head>${f === "index.html" ? fromStart : own}`));
}
console.log(`ok: ${pages.length} pages in ${relative(root, out)}/, server ${server}`);
