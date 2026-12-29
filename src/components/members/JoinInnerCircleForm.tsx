import { useState, type FormEvent } from "react";
import { Field } from "@/components/calm/Paper";
import { joinInnerCircle } from "@/lib/innerCircle";
import { useAuth } from "@/contexts/AuthContext";

/** Email capture for the Inner Circle list. Used on /innercircle and elsewhere. */
const JoinInnerCircleForm = ({ source = "inner-circle", withName = true, cta = "Join the Inner Circle" }: { source?: string; withName?: boolean; cta?: string }) => {
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email ?? "");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setState("busy");
    setMessage(null);
    const result = await joinInnerCircle({ email, name, source, userId: user?.id ?? null });
    if (result.ok === false) {
      setState("idle");
      setMessage(result.message);
      return;
    }

    setState("done");
    setMessage(result.already ? "You are already on the list." : "You're in. Watch your inbox.");
  };

  if (state === "done")
    return (
      <p className="ca-tells" role="status">
        {message}
      </p>
    );
  return (
    <form className="ca-fields" onSubmit={onSubmit}>
      {withName && <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />}
      <Field label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={255} required />
      {message && (
        <p className="ca-tells" role="alert">
          {message}
        </p>
      )}
      <button type="submit" className="ca-buy" disabled={state === "busy"}>
        {cta}
      </button>
    </form>
  );
};

export default JoinInnerCircleForm;
