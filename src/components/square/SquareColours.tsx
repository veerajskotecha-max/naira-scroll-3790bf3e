import type { CSSProperties, SyntheticEvent } from "react";
import { isBuyable } from "@/lib/baguetteBracelet";
import { allColours, stoneOf, type SquareGroup } from "@/lib/squareBracelet";
import { onRadioGroupKeyDown, rovingTabIndex } from "@/lib/radioGroup";

/*
  The two bracelets' colours: one row for each group, Square then Round, each
  row headed by its group's name. Every colour is a square showing one of its
  own stones, photographed, with its name under it: the stone's real colour
  and its cut, square or round (lib/squareBracelet `stoneOf`). It is the
  Baguette Bracelet's colour row (components/baguette/BaguetteColours) drawn
  twice. The square shows the stone's flat tint until the photograph
  arrives, and keeps it if the photograph never does.

  One radio group across both rows, since one colour is chosen in all: one
  Tab stop, and the arrow keys run along the first row into the second. Each
  colour is read out with its group ("Green, square"), since Green and Violet
  come in both. A colour that is sold out stays in its row, stepped back and
  named as sold out.

  Both rows are laid out for seven colours, so a row of six lines its squares
  up under the row above.
*/
type Props = {
  groups: readonly SquareGroup[];
  /** The chosen colour's listing. */
  selected: string;
  onPick: (handle: string) => void;
};

const hide = (event: SyntheticEvent<HTMLImageElement>) => {
  event.currentTarget.style.display = "none";
};

const SquareColours = ({ groups, selected, onPick }: Props) => {
  const colours = allColours(groups);
  const chosen = colours.findIndex((entry) => entry.handle === selected);
  const columns = Math.max(...groups.map((group) => group.colours.length));
  return (
    <div role="radiogroup" aria-label="Colour" onKeyDown={onRadioGroupKeyDown} className="sq-groups" data-colours>
      {groups.map((group) => (
        <div key={group.name} className="sq-group" data-group={group.name.toLowerCase()}>
          <p className="nc-label sq-group__name" aria-hidden="true">
            {group.name}
          </p>
          <div className="bq-colours" style={{ "--bq-count": columns } as CSSProperties}>
            {group.colours.map((entry) => {
              const index = colours.indexOf(entry);
              const soldOut = !isBuyable(entry);
              const name = `${entry.colour}, ${group.name.toLowerCase()}`;
              const stone = stoneOf(entry, 96);
              return (
                <button
                  key={entry.handle}
                  type="button"
                  role="radio"
                  aria-checked={index === chosen}
                  aria-label={soldOut ? `${name}, sold out` : name}
                  tabIndex={rovingTabIndex(chosen, index)}
                  onClick={() => onPick(entry.handle)}
                  className="bq-colour"
                  data-colour={entry.colour.toLowerCase()}
                  data-sold-out={soldOut ? "" : undefined}
                >
                  <span className="bq-colour__chip" style={{ background: entry.tint }}>
                    {stone && (
                      <img
                        src={stone}
                        srcSet={`${stone} 2x, ${stoneOf(entry, 144)} 3x`}
                        alt=""
                        width={48}
                        height={48}
                        decoding="async"
                        onError={hide}
                      />
                    )}
                  </span>
                  <span className="bq-colour__name" aria-hidden="true">
                    {entry.colour}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SquareColours;
