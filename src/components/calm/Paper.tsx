import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";

/*
  A page to read, or to fill in: its name, a line under it, and then what it is
  for. Longer words lie in closed parts, one line each.
*/
const Paper = ({ title, say, children }: { title: string; say?: ReactNode; children?: ReactNode }) => (
  <main className="ca-paper">
    <h1 className="ca-h">{title}</h1>
    {say && <p className="ca-paper__say">{say}</p>}
    {children}
  </main>
);
export default Paper;

type Own = { label: string; /** A word about it, under the line. */ note?: string };
/** A line to write on, its name above it. */
export const Field = ({ label, note, ...rest }: Own & InputHTMLAttributes<HTMLInputElement>) => {
  const id = useId();
  return (
    <p className="ca-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} {...rest} />
      {note && <small>{note}</small>}
    </p>
  );
};
/** Room for a few lines. */
export const Lines = ({ label, note, ...rest }: Own & TextareaHTMLAttributes<HTMLTextAreaElement>) => {
  const id = useId();
  return (
    <p className="ca-field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} rows={3} {...rest} />
      {note && <small>{note}</small>}
    </p>
  );
};
/** Something to agree to. */
export const Agree = ({ children, ...rest }: { children: ReactNode } & InputHTMLAttributes<HTMLInputElement>) => (
  <label className="ca-agree">
    <input type="checkbox" {...rest} />
    <span>{children}</span>
  </label>
);
