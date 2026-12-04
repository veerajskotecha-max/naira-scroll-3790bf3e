import type { CSSProperties, SyntheticEvent } from "react";
import { isBuyable, swatchOf, type BaguetteColour } from "@/lib/baguetteBracelet";
import { onRadioGroupKeyDown, rovingTabIndex } from "@/lib/radioGroup";

/*
  The bracelet's colours, one row under its photograph: each a square of its
  own stones (cut from the listing's close photograph, lib `swatchOf`) with
  its name under it, the advert's names in the advert's order. Choosing one
  changes the photographs, the words and what the buttons add.

  A radio group, as the product page's metal and stone pickers are: one Tab
  stop, the arrow keys move along it. A colour that is sold out stays in the
  row, stepped back and named as sold out; chosen, the page offers to reserve
  it on WhatsApp, as the product page does.

  The square shows the colour's flat tint until its photograph arrives, and
  keeps it if the photograph never does.
*/
type Props = {
  colours: readonly BaguetteColour[];
  /** The chosen colour's listing. */
  selected: string;
  onPick: (handle: string) => void;
};

const hide = (event: SyntheticEvent<HTMLImageElement>) => {
  event.currentTarget.style.display = "none";
};

const BaguetteColours = ({ colours, selected, onPick }: Props) => {
  const chosen = colours.findIndex((entry) => entry.handle === selected);
  return (
    <div
      role="radiogroup"
      aria-label="Colour"
      onKeyDown={onRadioGroupKeyDown}
      className="bq-colours"
      style={{ "--bq-count": colours.length } as CSSProperties}
      data-colours
    >
      {colours.map((entry, index) => {
        const swatch = swatchOf(entry.piece);
        const soldOut = !isBuyable(entry);
        return (
          <button
            key={entry.handle}
            type="button"
            role="radio"
            aria-checked={index === chosen}
            aria-label={soldOut ? `${entry.colour}, sold out` : entry.colour}
            tabIndex={rovingTabIndex(chosen, index)}
            onClick={() => onPick(entry.handle)}
            className="bq-colour"
            data-colour={entry.colour.toLowerCase()}
            data-sold-out={soldOut ? "" : undefined}
          >
            <span className="bq-colour__chip" style={{ backgroundColor: entry.tint }}>
              {swatch && <img src={swatch} alt="" width={48} height={48} decoding="async" onError={hide} />}
            </span>
            <span className="bq-colour__name" aria-hidden="true">
              {entry.colour}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default BaguetteColours;
