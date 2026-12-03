// Responsive audit: loads pages at many widths and reports horizontal overflow.
// Usage: node scripts/responsive-audit.mjs [baseUrl] [--shots dir] [--paths /a,/b] [--admin]
//   --admin signs in first with ADMIN_EMAIL / ADMIN_PASSWORD (run with: node --env-file=.env.local …)
import { chromium } from "playwright";

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith("http")) || "http://localhost:3000";
const opt = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const shots = opt("--shots");
const cookie = opt("--cookie");
const widths = [320, 360, 375, 414, 768, 1024, 1280, 1440, 1920];
const defaultPaths = ["", "/properties", "/properties?view=list", "/rent", "/sale", "/properties/__first__", "/about", "/services", "/contact", "/favourites", "/privacy", "/terms", "/does-not-exist"];
const paths = opt("--paths") ? opt("--paths").split(",") : null;

const browser = await chromium.launch();
const ctx = await browser.newContext({ reducedMotion: "reduce" });
if (cookie) { const [name, ...v] = cookie.split("="); await ctx.addCookies([{ name, value: v.join("="), url: base }]); }
const page = await ctx.newPage();
const errors = [];
let current = "";
page.on("console", (m) => m.type() === "error" && errors.push(`${current}: ${m.text().slice(0, 160)}`));
page.on("pageerror", (e) => errors.push(`${current}: ${String(e).slice(0, 160)}`));

if (args.includes("--admin")) {
  await page.goto(`${base}/admin/login`);
  await page.fill("#email", process.env.ADMIN_EMAIL ?? "");
  await page.fill("#password", process.env.ADMIN_PASSWORD ?? "");
  await Promise.all([page.waitForURL((u) => !u.pathname.startsWith("/admin/login"), { timeout: 15000 }), page.click('button[type="submit"]')]);
}

let firstSlug = "";
if (!paths && !args.includes("--admin")) {
  await page.goto(`${base}/en/properties`);
  firstSlug = (await page.locator('a[href*="/en/properties/"]').first().getAttribute("href"))?.split("/").pop() ?? "";
}
const adminPaths = ["/admin", "/admin/properties", "/admin/properties/new", "/admin/properties/__id__", "/admin/categories", "/admin/locations", "/admin/enquiries", "/admin/viewings", "/admin/messages", "/admin/subscribers", "/admin/services", "/admin/testimonials", "/admin/media", "/admin/settings"];
if (args.includes("--admin") && !paths) {
  await page.goto(`${base}/admin/properties`);
  const id = (await page.locator('a[href^="/admin/properties/"]:not([href$="/new"])').first().getAttribute("href"))?.split("/").pop();
  adminPaths[3] = `/admin/properties/${id}`;
}
const list = paths ?? (args.includes("--admin") ? adminPaths : null) ?? ["en", "ar"].flatMap((l) => defaultPaths.map((p) => `/${l}${p.replace("__first__", firstSlug)}`));

let problems = 0;
for (const path of list) {
  for (const w of widths) {
    current = `${path} @${w}`;
    await page.setViewportSize({ width: w, height: w < 768 ? 800 : 900 });
    await page.goto(base + path, { waitUntil: "networkidle" }).catch(() => {});
    await page.waitForTimeout(150);
    const r = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const out = { scroll: document.documentElement.scrollWidth, vw, offenders: [], tiny: 0 };
      for (const el of document.querySelectorAll("body *")) {
        const cs = getComputedStyle(el);
        if (cs.position === "fixed" && cs.visibility !== "visible") continue;
        const b = el.getBoundingClientRect();
        if (b.width === 0 || b.height === 0) continue;
        // skip things inside horizontal scrollers (intended)
        let p = el.parentElement, clipped = false;
        while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") { clipped = true; break; } p = p.parentElement; }
        if (clipped) continue;
        if (b.right > vw + 1 || b.left < -1) {
          out.offenders.push(`${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${String(el.className).split(" ").slice(0, 4).join(".")} [${Math.round(b.left)}→${Math.round(b.right)}] "${(el.textContent || "").trim().slice(0, 30)}"`);
        }
        if (el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(cs.fontSize) < 11) out.tiny++;
      }
      out.offenders = out.offenders.slice(0, 5);
      return out;
    });
    const bad = r.scroll > r.vw + 1 || r.offenders.length;
    if (bad) { problems++; console.log(`✗ ${path} @${w}: scrollWidth ${r.scroll} > ${r.vw}`); r.offenders.forEach((o) => console.log("    " + o)); }
    if (r.tiny > 2) console.log(`  · ${path} @${w}: ${r.tiny} text nodes < 11px`);
    if (shots && [320, 768, 1440].includes(w)) await page.screenshot({ path: `${shots}/${path.replace(/[/?=]/g, "_") || "_root"}-${w}.png`, fullPage: true });
  }
}
console.log(`\n${problems} overflow problem(s) across ${list.length} pages × ${widths.length} widths`);
if (errors.length) console.log("Console errors:\n" + [...new Set(errors)].slice(0, 15).join("\n"));
await browser.close();
