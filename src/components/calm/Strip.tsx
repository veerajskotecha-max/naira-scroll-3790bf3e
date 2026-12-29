import { useState } from "react";

/**
 * What the shop promises on the bag, running in one line along a thin black strip.
 * A tap holds it still and lets it go on; it is read out once, and who asked for
 * less movement gets the lines standing, all in sight.
 */
const Strip = ({ of }: { of: string[] }) => {
  const [held, setHeld] = useState(false);
  return (
    <div className="ca-strip" data-held={held || undefined} onClick={() => setHeld(!held)}>
      <p className="ca-sr">{of.join(". ")}.</p>
      {/* The same line twice: once the first has run out, the second stands where it began. */}
      <div aria-hidden="true" style={{ animationDuration: `${of.join("").length * 0.24}s` }}>
        {[0, 1].map((turn) => (
          <ul key={turn}>
            {of.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
};

export default Strip;
