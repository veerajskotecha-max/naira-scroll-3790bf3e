/*
  The price row: the price, the only medium-weight figure in the buy box, named
  as the MRP it is, and a quiet note (the tax line). No second price crossed out
  beside it, whatever Shopify holds: what comes off comes off by the offer (the
  owner, 30 Dec 2026: "Dont show discounted prices show it mrp").
*/
type Props = {
  /** The price as shown, e.g. "₹1,049". */
  price: string;
  /** e.g. "incl. of all taxes". */
  note?: string;
  id?: string;
  className?: string;
};

const CleanPrice = ({ price, note, id, className = "" }: Props) => (
  <div id={id} className={`nc-price ${className}`.trim()}>
    <span className="nc-price__now">
      <span className="nc-price__mrp">MRP </span>
      {price}
    </span>
    {note ? <span className="nc-price__note">{note}</span> : null}
  </div>
);

export default CleanPrice;
