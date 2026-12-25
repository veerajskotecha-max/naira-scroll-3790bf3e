/* A sheet with many sets, seated by the page's own code. ?w=390&h=590&foot=30&n=necks&a=arms&e=ears */
import { dress, seated, type Seat } from "@/components/colour/dress";
import arms from "../../../set/arms.json";
import ears from "../../../set/ears.json";
import necks from "../../../set/necks.json";
import data from "../colour.json";
const q = new URLSearchParams(location.search);
const [W, H, F] = ["w", "h", "foot"].map((k) => +(q.get(k) ?? { w: 390, h: 590, foot: 30 }[k]!));
const pieces = (data as any).pieces ?? data;
const list: any[] = Array.isArray(pieces) ? pieces : Object.values(pieces);
const by = (k: string) => list.find((p) => p.key === k || p.handle === k)!;
const pick = (k: string, all: object) => q.get(k)?.split(",") ?? Object.keys(all);
const g = document.getElementById("g")!;
const E = pick("e", ears);
const each = q.get("all") !== null;
let i = 0;
for (const n of pick("n", necks)) for (const a of pick("a", arms)) for (const e of each ? E : [E[i++ % E.length]]) {
  const [neck, arm, ear] = [(necks as any)[n], (arms as any)[a], (ears as any)[e]];
  const p = by(n);
  const box = document.createElement("div");
  box.className = "b";
  const f = by(a);
  box.style.cssText = `width:${W}px;height:${H}px;background:${q.get("f") ?? f.field}`;
  const t = performance.now();
  const [BW, BH] = q.get('zoom') ? [390, 590] : [W, H];
  const d = dress(neck, p.her.ar, ear, arm, BW, BH, F);
  const ms = performance.now() - t;
  const put = (src: string, s: Seat) => {
    const im = new Image();
    im.src = src;
    const z = seated(s);
    Object.assign(im.style, { ...z, left: "0", top: "0", width: z.width + "px", height: z.height + "px" });
    box.append(im);
  };
  const z = +(q.get("zoom") ?? 0); // look at one place from close by
  if (d && z) { const [cx, cy] = d.at[(q.get("at") ?? "ear") as "ear"]; const wrap = document.createElement("div"); wrap.style.cssText = `position:absolute;inset:0;transform-origin:0 0;transform:translate(${W / 2 - cx * z}px,${H / 2 - cy * z}px) scale(${z})`; box.append(wrap); const was = box.append.bind(box); box.append = (...n: any[]) => (n[0] instanceof HTMLImageElement ? wrap.append(...n) : was(...n)); }
  if (d && q.get("list") === null) { put(p.her.on, d.her); put(ear.src, d.ear); put(arm.src, d.hand); }
  const say = document.createElement("i");
  say.textContent = `${n.slice(0, 9)} ${a.slice(0, 9)} ${e.slice(0, 9)} ${d ? d.s.toFixed(1) : "NONE"} ${ms.toFixed(1)}ms`;
  box.append(say);
  g.append(box);
}
