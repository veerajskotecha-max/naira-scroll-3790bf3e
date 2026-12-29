import { LETTERS } from "./newLook";

/*
  A page of the new look asks for its letters and for the photographs of its
  first screen (those it has marked as urgent) at the very top of its head
  (scripts/prerender.ts). To a browser they are as urgent as the program, and a
  host sends what is equally urgent in the order it was asked for: behind the
  program, the photograph she came for was there three seconds later on a slow
  line.
*/
export const photographsFirst = (html: string): string => {
  const body = html.indexOf("<body");
  if (body === -1) return html;
  const photographs = [...html.slice(body).matchAll(/<img\b[^>]*>/gi)]
    .filter(([tag]) => /\bfetchpriority="high"/i.test(tag))
    .map(([tag]) => tag.match(/\bsrc="([^"]+)"/i)?.[1])
    .filter((src): src is string => !!src);
  const first = [
    ...LETTERS.map((href) => `<link rel="preload" as="font" type="font/woff2" href="${href}" crossorigin="anonymous">`),
    ...photographs.map((src) => `<link rel="preload" as="image" href="${src}" fetchpriority="high">`),
  ].join("");
  return html.replace(/<meta name="viewport"[^>]*>/i, (tag) => tag + first);
};
