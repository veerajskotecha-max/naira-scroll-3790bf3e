/* Does she find a seat for every earring × necklace × hand piece, at every width of a phone? */
import data from "../app3/src/calm.json";
import { dress } from "@/components/calm/dress";
const all = data as any[];
const of = (k: string) => all.filter((p) => p.her[k]);
const [ears, necks, hands] = [of("lobe"), of("bust"), of("arm")];
const none: string[] = []; const cut: string[] = []; let n = 0; let near = 99; let far = 0;
for (const w of [320, 344, 360, 375, 390, 412, 430, 480]) for (const e of ears) for (const b of necks) for (const a of hands) {
  n++;
  const look = dress(b.her.bust, b.her.ar, e.her.lobe, a.her.arm, w, w * 1.2);
  if (!look) { none.push(`${w} ${e.key} ${b.key} ${a.key}`); continue; }
  // All of the earring stands in the picture, and all of the piece at her wrist.
  const face = b.her.bust.face ?? 1; const L = e.her.lobe; const high = L.high * face;
  const { eye, s, at } = look; const H = w * 1.2; const [rx, ry] = a.her.arm.r; const r = Math.min(rx, ry) * s;
  if (b.her.bust.lobe[1] - eye.top < high || look.ear.y + (L.at[1] * L.w * L.ar * face - high) * s < 0) cut.push(`${w} ear ${e.key} ${b.key}`);
  if (at.hand[1] + r > H || at.hand[0] - r < 0 || at.hand[0] + r > w) cut.push(`${w} hand ${a.key} ${b.key}`);
  near = Math.min(near, s / (w / 100)); far = Math.max(far, s / (w / 100));
}
console.log(ears.length, necks.length, hands.length, n, "looks;", none.length, "without a seat", none.slice(0, 5), "|", cut.length, "pieces cut", cut.slice(0, 5), "| a centimetre is", near.toFixed(1), "to", far.toFixed(1), "hundredths of the width");
