/* Does she find a seat for everything a page offers her? PART=0..3 W=390 */
import data from "../app3/src/calm.json"; import rest from "../app3/src/more.json"; import on from "../app3/src/tryon.json";
import { dress } from "@/components/calm/dress";
import { suits } from "@/components/calm/Wear";
const T = on as any, C = new Map((data as any[]).map((p) => [p.handle, p]));
const all = (rest as any[]).map((p) => { const w = C.get(p.handle) as any; return { ...(w ?? {}), ...p, with: p.with ?? w?.with, her: { ...(w?.her ?? {}), ...p.her, lobe: w?.her.lobe, bust: w?.her.bust, arm: w?.her.arm, ...(T[p.handle] ?? {}) } }; });
const by = new Map(all.map((p) => [p.handle, p])); const can = (p: any) => p.her.lobe || p.her.bust || p.her.arm;
const W = +(process.env.W || 390), part = +(process.env.PART || 0), of = +(process.env.OF || 1);
let n = 0; const bad: Record<string, Set<string>> = {}; const cms: number[] = []; const cut: Record<string, Set<string>> = {}; let bare: string[] = [];
all.forEach((p, i) => { if (i % of !== part) return; if (!can(p)) return void bare.push(p.handle); if (p.out || p.pre) return;
  const pool = (k: string) => (p.place === k ? [p] : (p.with?.[k] ?? []).map((h: string) => by.get(h)).filter((q: any) => q && can(q) && suits(p, q) && !q.out && !q.pre && !q.choice).slice(0, 8));
  const [E, N, H] = ["ear", "neck", "hand"].map(pool); if (!E.length || !N.length || !H.length) return void bare.push(p.handle + " (no partners)");
  for (const e of E) for (const b of N) for (const a of H) { n++; const B = b.her.bust, L = e.her.lobe; const look = dress(B, B.ar ?? b.her.ar, L, a.her.arm, W, W * 1.2); const k = `${e.handle} + ${b.handle}`;
    if (!look) { (bad[k] ??= new Set()).add(a.handle); continue; } cms.push(look.s / (W / 100));
    const f = B.face ?? 1; if (B.lobe[1] - look.eye.top < L.high * f) (cut[k] ??= new Set()).add(p.handle);
    const [rx, ry] = a.her.arm.r, r = Math.min(rx, ry) * look.s, hd = look.at.hand; if (hd[1] + r > W * 1.2 || hd[0] - r < 0 || hd[0] + r > W) (cut["hand " + a.handle + " " + b.handle] ??= new Set()).add(p.handle); } });
cms.sort((a, b) => a - b); const show = (o: any) => Object.entries(o).map(([k, v]: any) => `${k}: ${v.size} ${[...v].slice(0, 2)}`).slice(0, 40);
console.log(JSON.stringify({ n, bare, noSeat: show(bad), cut: show(cut), cm: [cms[0], cms[cms.length >> 1], cms[cms.length - 1]].map((x) => +x.toFixed(2)) }, null, 1));
