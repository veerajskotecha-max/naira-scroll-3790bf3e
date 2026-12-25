import { calm } from "./film";
import { flood } from "./flood";

/*
  From one page to the next: the colour of the next one floods the screen from
  the tile that was touched, and the picture on the tile goes along, to where
  the piece will stand. The page is there when both have arrived, and nothing
  under them can be touched in the meantime.
*/
export const carry = (field: string, tile: HTMLElement | undefined, go: (there: () => void) => void, done: () => void) => {
  if (!tile || calm()) return go(done);
  const [r, w, h] = [tile.getBoundingClientRect(), innerWidth, innerHeight];
  const over = document.createElement("div");
  over.className = "cl-over";
  const ground = document.createElement("span");
  ground.style.background = field;
  over.append(ground);
  const photo = tile.querySelector("img");
  if (photo?.naturalWidth) {
    /* The picture as it stands on the tile, without the empty part of its box. */
    const b = photo.getBoundingClientRect();
    const ar = photo.naturalHeight / photo.naturalWidth;
    const wide = Math.min(b.width, b.height / ar);
    const style = getComputedStyle(photo).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const from = { x: b.x + (b.width - wide) * style[0], y: b.y + (b.height - wide * ar) * style[1] };
    const to = Math.min(w * 0.94, (h * 0.5) / ar);
    const copy = photo.cloneNode() as HTMLImageElement;
    copy.removeAttribute("class");
    copy.style.cssText = `width:${to}px;height:${to * ar}px`;
    over.append(copy);
    copy.animate(
      [{ transform: `translate(${from.x}px,${from.y}px) scale(${wide / to})` }, { transform: `translate(${(w - to) / 2}px,${h * 0.44 - (to * ar) / 2}px)` }],
      { duration: 620, easing: "cubic-bezier(.3,.7,.1,1)", fill: "both" },
    );
  }
  document.body.append(over);
  const run = flood(ground, { x: r.left + r.width / 2, y: Math.min(h - 10, Math.max(10, r.top + r.height / 2)), w, h }, 560);
  const arrive = () => {
    ground.style.clipPath = "none";
    go(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          over.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 90, easing: "ease", fill: "both" }).onfinish = () => {
            over.remove();
            done();
          };
        }),
      ),
    );
  };
  run.finished.then(arrive, arrive);
};
