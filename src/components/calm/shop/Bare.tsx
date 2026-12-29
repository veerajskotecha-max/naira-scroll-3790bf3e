import type { ReactNode } from "react";
import NairaWordmark from "@/components/NairaWordmark";
import { useWhite } from "./white";
import "../calm.css";

/** A page she only passes through: the shop's name, and what is happening. */
const Bare = ({ title, children }: { title: ReactNode; children?: ReactNode }) => {
  useWhite();
  return (
    <div className="ca ca--page">
      <main className="ca-bare">
        <NairaWordmark still className="ca-mark" />
        <h1 className="ca-h">{title}</h1>
        {children}
      </main>
    </div>
  );
};

export default Bare;
