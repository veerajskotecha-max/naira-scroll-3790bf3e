/* Does she find a seat for every earring × necklace × hand piece, at every width of a phone? */
import data from "../app3/src/calm.json";
import { dress } from "@/components/calm/dress";
const all = data as any[];
const of = (k: string) => all.filter((p) => p.her[k]);
const [ears, necks, hands] = [of("lobe"), of("bust"), of("arm")];
const none: string[] = []; let n = 0;
for (const w of [320, 344, 360, 375, 390, 412, 430, 480]) for (const e of ears) for (const b of necks) for (const a of hands) {
  n++;
  if (!dress(b.her.bust, b.her.ar, e.her.lobe, a.her.arm, w, w * 1.12)) none.push(`${w} ${e.key} ${b.key} ${a.key}`);
}
console.log(ears.length, necks.length, hands.length, n, "looks;", none.length, "without a seat", none.slice(0, 5));
