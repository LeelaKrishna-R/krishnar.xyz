// /gh-activity.svg: my GitHub activity for the last 31 days, drawn here for
// the profile README. It used to come from github-readme-activity-graph on
// Vercel, which was switched off (402 DEPLOYMENT_DISABLED) and left a broken
// image on the profile. Now it uses the same contribution data as /about, in
// the site's colours (?theme=light|dark, the README picks one per GitHub
// theme), and it always answers with a valid SVG: if the data can't be
// fetched it says so instead of breaking. Presentation attributes only (no
// <style>), system fonts only: GitHub's image proxy loads nothing external.
import { getGithub } from "../../lib/live";

export const revalidate = 3600;

const THEMES = {
  dark: { bg: "#0c1012", card: "#151c20", ink: "#e8eef0", muted: "#9aa7ad", grid: "#26343a", line: "#3fd9ae", fill: "#3fd9ae" },
  light: { bg: "#f4f5f1", card: "#ffffff", ink: "#12161a", muted: "#58626a", grid: "#e1e4dd", line: "#0f9e78", fill: "#22b88f" },
};
const W = 900;
const H = 300;
const PAD = { l: 52, r: 28, t: 64, b: 42 };
const FONT = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const label = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

// a smooth path through the points (Catmull-Rom as cubic Béziers), clamped so it never dips below the axis
function smooth(pts, floor) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1y = Math.min(floor, p1[1] + (p2[1] - p0[1]) / 6);
    const c2y = Math.min(floor, p2[1] - (p3[1] - p1[1]) / 6);
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${c1y.toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

function render(t, days, total) {
  const head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">`;
  const frame = `<rect width="${W}" height="${H}" rx="14" fill="${t.card}"/>`;
  if (!days?.length) {
    return `${head}<title id="t">GitHub activity</title>${frame}<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-family="${FONT}" font-size="16" fill="${t.muted}">GitHub activity will be back shortly.</text></svg>`;
  }
  const n = days.length;
  const sum = days.reduce((a, d) => a + d.count, 0);
  const max = Math.max(4, ...days.map((d) => d.count));
  const step = Math.pow(10, Math.floor(Math.log10(max))) * (max / Math.pow(10, Math.floor(Math.log10(max))) > 5 ? 2 : 1);
  const top = Math.ceil(max / step) * step;
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const x = (i) => PAD.l + (i / (n - 1)) * iw;
  const y = (v) => PAD.t + ih - (v / top) * ih;
  const pts = days.map((d, i) => [x(i), y(d.count)]);
  const floor = y(0);
  const line = smooth(pts, floor);
  const area = `${line} L${x(n - 1).toFixed(1)},${floor} L${x(0).toFixed(1)},${floor} Z`;
  const ticks = [];
  for (let v = 0; v <= top; v += step) ticks.push(v);
  const best = days.reduce((a, d) => (d.count > a.count ? d : a), days[0]);
  const active = days.filter((d) => d.count > 0).length;
  const title = `${sum.toLocaleString("en-US")} contributions in the last ${n} days`;
  return [
    head,
    `<title id="t">${esc(title)}</title>`,
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.fill}" stop-opacity="0.38"/><stop offset="1" stop-color="${t.fill}" stop-opacity="0.02"/></linearGradient></defs>`,
    frame,
    `<text x="${PAD.l - 30}" y="32" font-family="${FONT}" font-size="17" font-weight="700" fill="${t.ink}">GitHub activity · last ${n} days</text>`,
    `<text x="${W - PAD.r}" y="32" text-anchor="end" font-family="${FONT}" font-size="14" fill="${t.muted}"><tspan font-weight="700" fill="${t.line}">${sum.toLocaleString("en-US")}</tspan> contributions · ${active} active days${typeof total === "number" ? ` · ${total.toLocaleString("en-US")} in the past year` : ""}</text>`,
    ...ticks.map((v) => `<line x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${t.grid}" stroke-width="1"${v ? ' stroke-dasharray="3 5"' : ""}/><text x="${PAD.l - 10}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-family="${FONT}" font-size="11" fill="${t.muted}">${v}</text>`),
    `<path d="${area}" fill="url(#g)"/>`,
    `<path d="${line}" fill="none" stroke="${t.line}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`,
    ...pts.map(([px, py], i) => `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${days[i] === best ? 4.6 : 2.6}" fill="${days[i] === best ? t.line : t.card}" stroke="${t.line}" stroke-width="1.8"><title>${esc(`${label(days[i].date)}: ${days[i].count}`)}</title></circle>`),
    ...days.map((d, i) => (i % 5 === 0 || i === n - 1 ? `<text x="${x(i).toFixed(1)}" y="${H - 16}" text-anchor="middle" font-family="${FONT}" font-size="11" fill="${t.muted}">${esc(label(d.date))}</text>` : "")),
    `</svg>`,
  ].join("");
}

export async function GET(req) {
  const theme = new URL(req.url).searchParams.get("theme") === "light" ? "light" : "dark";
  const gh = await getGithub().catch(() => null);
  const days = gh?.days ? gh.days.slice(-31) : null;
  return new Response(render(THEMES[theme], days, gh?.lastYear), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
