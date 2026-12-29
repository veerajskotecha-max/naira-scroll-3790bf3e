import { describe, expect, it } from "vitest";
import { LETTERS } from "./newLook";
import { photographsFirst } from "./photographsFirst";

const page = (imgs: string) => `<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><script type="module" src="/assets/index.js"></script></head><body><div id="root">${imgs}</div></body>`;
const high = (src: string) => `<img alt="" fetchpriority="high" src="${src}">`;

describe("photographsFirst", () => {
  it("asks for the urgent photographs and the letters before the program", () => {
    const html = photographsFirst(page(`<img src="/logo.webp">${high("/a.webp")}${high("/b.webp")}<img src="/late.webp" loading="lazy">`));
    const program = html.indexOf("/assets/index.js");
    for (const href of ["/a.webp", "/b.webp", ...LETTERS]) {
      const at = html.indexOf(`href="${href}"`);
      expect(at).toBeGreaterThan(html.indexOf("viewport"));
      expect(at).toBeLessThan(program);
    }
    expect(html).not.toContain('href="/late.webp"');
    expect(html).not.toContain('href="/logo.webp"');
  });

  it("asks for the letters alone where no photograph is urgent", () => {
    const html = photographsFirst(page('<img src="/logo.webp">'));
    expect(html).not.toContain('as="image"');
    expect(html).toContain(LETTERS[0]);
  });
});
