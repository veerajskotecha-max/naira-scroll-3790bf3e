import { evenWas, sumOf, nextRate } from "../../next/src/components/calm/sums";
import data from "../app3/src/calm.json";
const all = (data as any[]).map((p) => ({ handle: p.handle, price: p.price, was: p.was }));
let n = 0, bad = 0;
const no = (t: string) => { if (bad++ < 5) console.log("BAD", t); };
for (let i = 0; i < 60000; i++) {
  const bag: any[] = [];
  const want = 1 + Math.floor(Math.random() * 6);
  while (bag.length < want) bag.push(all[Math.floor(Math.random() * all.length)]);
  const s = sumOf(bag);
  n++;
  const goods = bag.reduce((a, p) => a + p.price, 0);
  const rate = want >= 3 ? 0.2 : want === 2 ? 0.1 : 0;
  if (s.goods !== goods || s.rate !== rate || s.total !== Math.round(goods * (1 - rate))) no(`sum ${goods} ${s.total}`);
  if (s.total + s.off !== s.goods) no("the line and the total do not add up");
  if (s.chain !== s.total >= 4000) no("chain");
  if (s.online !== Math.round(s.total * 0.95)) no("online");
  if (nextRate(want) !== (want === 1 ? 0.1 : want === 2 ? 0.2 : null)) no("next");
  if (want >= 3 && !s.chain) {
    const p = all[Math.floor(Math.random() * all.length)];
    const t = sumOf([...bag, p]);
    if (!t.chain && t.chainShort !== s.chainShort - p.price) no(`countdown ${s.chainShort} - ${p.price} = ${t.chainShort}`);
    if (t.chain !== p.price >= s.chainShort) no(`chain comes too early or too late: ${s.chainShort}, ${p.price}`);
  }
}
/* A crossed-out price in a family of colours: on every colour, or on none; every other piece keeps its own. */
{
  const raw = data as any[];
  const now = evenWas(raw as any) as any[];
  const colours = now.filter((p) => p.family);
  if (now.length !== raw.length || now.some((p, i) => p.handle !== raw[i].handle || p.price !== raw[i].price)) no("evenWas changes more than the crossed-out price");
  if (new Set(colours.map((p) => p.was ?? null)).size !== 1) no("one colour shows a crossed-out price and another does not");
  if (now.some((p, i) => !p.family && p.was !== raw[i].was)) no("a piece on its own lost its crossed-out price");
  const whole = raw.map((p) => (p.family ? { ...p, was: 1699 } : p));
  if ((evenWas(whole as any) as any[]).some((p) => p.family && p.was !== 1699)) no("all seven have one, and it is not shown");
  console.log("colours", colours.length, "crossed out", [...new Set(colours.map((p) => p.was ?? "none"))].join(" "), "| others crossed out", now.filter((p) => !p.family && p.was).length);
}
console.log(n, "bags,", bad, "wrong");
