import { useEffect, useRef } from "react";
import { useBook } from "./catalogue";
import { useFrame } from "./useFrame";

/** The menu and the search over a page that shows no pieces itself (./Frame): it opens as soon as it is here, if it has been asked for meanwhile. */
const FrameMenu = ({ asked }: { asked?: { find: boolean } }) => {
  const frame = useFrame({ book: useBook() });
  const last = useRef(frame);
  last.current = frame;
  useEffect(() => {
    if (asked) last.current[asked.find ? "onFind" : "onMenu"]();
  }, [asked]);
  return frame.menu;
};

export default FrameMenu;
