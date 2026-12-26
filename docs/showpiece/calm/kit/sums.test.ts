import { sumOf, nextRate } from "../../next/src/components/calm/sums";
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
console.log(n, "bags,", bad, "wrong");
