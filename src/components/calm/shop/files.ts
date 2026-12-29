import { useEffect, useState } from "react";
import { lightOf, readSaved, type PageFile } from "./catalogue";

/*
  The file a product page is made from: its photographs, its words and what
  goes with it, some 4 KB. The page she lands on has it inside; for every other
  one it is fetched as soon as a finger touches the way to it.
*/
export const FILE_ID = "nf-calm-page";
const here = new Map<string, PageFile>();
const coming = new Map<string, Promise<PageFile | null>>();
/* Those the shop has answered it does not have. */
const missing = new Set<string>();
const landed = readSaved<PageFile & { name: string }>(FILE_ID);
if (landed?.pieces) here.set(landed.name, landed);

const get = async (name: string) => {
  const stop = new AbortController();
  const late = window.setTimeout(() => stop.abort(), 9000);
  try {
    const answer = await fetch(`/assets/j/d/${name}.json`, { signal: stop.signal });
    const said = await answer.text();
    try {
      if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
      const file = JSON.parse(said) as PageFile;
      missing.delete(name);
      return file;
    } catch (e) {
      missing.add(name);
      throw e;
    }
  } finally {
    clearTimeout(late);
  }
};

/** What there is of it already. */
export const fileOf = (handle?: string) => here.get(lightOf(handle)?.page ?? "") ?? null;

/** Fetches it, once; nothing, if it cannot be had. */
export const bring = (handle?: string): Promise<PageFile | null> => {
  const name = lightOf(handle)?.page;
  if (!name) return Promise.resolve(null);
  const got = here.get(name);
  if (got) return Promise.resolve(got);
  const on = coming.get(name);
  if (on) return on;
  const it = get(name)
    .catch(() => get(name))
    .then(
      (file) => {
        here.set(name, file);
        return file;
      },
      () => null,
    )
    .finally(() => coming.delete(name));
  coming.set(name, it);
  return it;
};

/** For the first page of a visit: its file is there before the page is drawn. */
export const prepare = async (pathname: string): Promise<void> => {
  const handle = /^\/(?:jewellery|jewelry|products?)\/([^/]+)\/?$/.exec(pathname)?.[1];
  if (handle) await bring(decodeURIComponent(handle)).catch(() => null);
};

const AGAIN = 2500;
/** The file of the page she is on: `undefined` while it is on its way, `null` if there is none. Where the line is gone it is asked for until it is back. */
export const useFile = (handle: string): PageFile | null | undefined => {
  const [, draw] = useState(0);
  const file = fileOf(handle);
  const name = lightOf(handle)?.page;
  const none = !name || missing.has(name);
  useEffect(() => {
    if (file || none) return;
    let on = true;
    let t = 0;
    const go = () => {
      clearTimeout(t);
      void bring(handle).then((got) => {
        if (!on) return;
        if (got || missing.has(name!)) draw((n) => n + 1);
        else t = window.setTimeout(go, AGAIN);
      });
    };
    go();
    window.addEventListener("online", go);
    return () => {
      on = false;
      clearTimeout(t);
      window.removeEventListener("online", go);
    };
  }, [handle, file, name, none]);
  return file ?? (none ? null : undefined);
};
