import type { CSSProperties } from "react";
import { isBuyable } from "@/lib/baguetteBracelet";
import { allColours, type SquareGroup } from "@/lib/squareBracelet";
import { onRadioGroupKeyDown, rovingTabIndex } from "@/lib/radioGroup";

/*
  The two bracelets' colours: one row for each group, Square then Round, each
  row headed by its group's name. Every colour is a square of its stone's
  colour with its name under it (data/squareBracelet `tint`), the Baguette
  Bracelet's colour row (components/baguette/BaguetteColours) drawn twice.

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
                  <span className="bq-colour__chip" style={{ background: entry.tint }} />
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
