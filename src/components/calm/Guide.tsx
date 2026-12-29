import { RING_SIZE_CHART } from "@/data/ringSizing";
import type { Piece } from "./types";

/** These three were photographed without a card of their own. */
const WITHOUT = new Set(["pearl-link-bracelet", "riviere-classique-bracelet", "triple-dawn-cuff"]);
/** Where the cards are: another folder whenever one of them changes, because a phone keeps what it has. */
const CARDS = "/assets/j/guide-1";
/** The size card of a piece, as it stood on the former page, on white. */
export const guideOf = (piece: Piece) => (piece.bare || WITHOUT.has(piece.handle) ? undefined : `${CARDS}/${piece.handle}.webp`);
export const cardOf = (piece: Piece) => {
  const src = guideOf(piece);
  return src && <img className="ca-guide__card" src={src} alt={`${piece.name}, size guide`} width={1000} height={1000} decoding="async" />;
};

/** The US sizes a ring can be bent to. */
export const bendsOf = (piece: Piece) => {
  const fit = /^adjusts, US (\d+) to (\d+)/.exec(piece.size ?? "");
  return fit && ([Number(fit[1]), Number(fit[2])] as const);
};

/**
 * The size guide of the former product page, word for word (the owner, 29 Dec
 * 2026: "keep sizing guide like last one we had, exact same in white, on drop
 * down"): for a ring the chart in US sizes and how to measure; under it the
 * card of the piece. Without either it says its size in a sentence.
 */
const Guide = ({ piece, chosen }: { piece: Piece; chosen?: string }) => {
  if (piece.place !== "ring") return guideOf(piece) ? null : <p>{piece.real?.say.join(" ") || piece.measure}</p>;
  const mine = /US (\d+)/.exec(chosen ?? "")?.[1] ?? (piece.sized ? /US (\d+)/.exec(piece.size ?? "")?.[1] : undefined);
  const bends = bendsOf(piece);
  const outside = bends ? RING_SIZE_CHART.map((s) => s.us).filter((us) => Number(us) < bends[0] || Number(us) > bends[1]).map((us) => `US ${us}`) : [];
  return (
    <section className="ca-guide" aria-label="Ring size guide">
      <h4>Find your US ring size</h4>
      <p>Match your measurement to the chart below. Diameter is the inside width of a ring; circumference is the distance around your finger. All measurements are in centimetres (cm).</p>
      <table>
        <caption className="ca-sr">US ring sizes 5 to 9 with approximate inner diameter and circumference in centimetres</caption>
        <thead>
          <tr>
            <th scope="col">
              <b>US size</b>
            </th>
            <th scope="col">
              <b>Across</b>
              <small>Inner diameter, cm</small>
            </th>
            <th scope="col">
              <b>Around</b>
              <small>Circumference, cm</small>
            </th>
          </tr>
        </thead>
        <tbody>
          {RING_SIZE_CHART.map((s) => (
            <tr key={s.us} data-mine={mine === s.us || undefined}>
              <th scope="row">US {s.us}</th>
              <td>{s.diameterCm} cm</td>
              <td>{s.circumferenceCm} cm</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ca-small">Approximate reference measurements. Available sizes are shown in this piece’s size selector; this chart does not indicate stock.</p>
      <h5>Measure a ring you wear</h5>
      <ol>
        <li>Choose a ring that fits the same finger on the same hand.</li>
        <li>Lay it on a ruler and measure straight across the centre, from one inside edge to the other. Do not include the metal band.</li>
        <li>Match this width to the inner diameter column. For example, 1.65 cm across is US 6.</li>
      </ol>
      <h5>Estimate your finger size at home</h5>
      <ol>
        <li>Wrap a thin, non-stretch strip of paper around the base of your finger, snugly without squeezing.</li>
        <li>Mark where the ends meet, then lay the strip flat and measure from the start to the mark in cm.</li>
        <li>Match the length to the circumference column. For example, 5.44 cm around is US 7.</li>
      </ol>
      <p>Paper gives an estimate only; avoid stretchy thread. A jeweller’s ring sizer is the most reliable way to confirm your fit.</p>
      <h5>Before choosing</h5>
      <p>Measure 2–3 times with warm hands, preferably towards the end of the day. Check the ring can pass your knuckle. If between sizes or choosing a wide band, try the larger size and confirm the fit with a jeweller.</p>
      {bends && (
        <p>
          {`This open-back ring adjusts to fit US ${bends[0]}–${bends[1]}.`}
          {outside.length > 0 && ` ${outside.join(" and ")} ${outside.length > 1 ? "are chart references" : "is a chart reference"}, not its adjustable fit range.`}
        </p>
      )}
    </section>
  );
};

export default Guide;
