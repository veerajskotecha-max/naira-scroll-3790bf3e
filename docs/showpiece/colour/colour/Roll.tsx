import { rupees } from "./sums";

/* A price whose digits roll to the new figure. Read out as one number. */
const Roll = ({ value, className = "" }: { value: number; className?: string }) => {
  const text = rupees(value);
  const chars = [...text];
  return (
    <span className={`cl-roll ${className}`}>
      <span className="cl-sr">{text}</span>
      <span aria-hidden="true">
        {chars.map((c, i) => {
          const fromEnd = chars.length - i;
          return /\d/.test(c) ? (
            <span key={fromEnd} className="cl-roll__d" style={{ transitionDelay: `${(fromEnd - 1) * 22}ms` }}>
              <span style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <i key={d}>{d}</i>
                ))}
              </span>
            </span>
          ) : (
            <span key={`s${fromEnd}`}>{c}</span>
          );
        })}
      </span>
    </span>
  );
};

export default Roll;
