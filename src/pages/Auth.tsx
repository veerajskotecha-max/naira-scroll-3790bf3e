import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import Paper, { Agree, Field } from "@/components/calm/Paper";
import Frame from "@/components/calm/shop/Frame";
import PageSEO from "@/components/PageSEO";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/contexts/AuthContext";
import { trackPixel } from "@/lib/pixel";
import { joinInnerCircle } from "@/lib/innerCircle";
import { safeNextPath } from "@/lib/nextPath";

const credentials = z.object({
  email: z.string().trim().email({ message: "Please enter a valid email address" }).max(255),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }).max(72),
  name: z.string().trim().max(80).optional(),
});

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // A consent flow (MCP / OAuth clients) sends the member here with ?next=,
  // and must land back on that exact URL after every sign-in method.
  const nextPath = safeNextPath(searchParams.get("next") ?? "");
  const { session, loading } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [adConsent, setAdConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && session) navigate(nextPath, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the hop runs when the session resolves, to the next= the page opened with
  }, [loading, session, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const parsed = credentials.safeParse({ email, password, name });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    if (mode === "signup") {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: `${window.location.origin}${nextPath}`,
          data: { full_name: parsed.data.name || null },
        },
      });
      if (signUpError) {
        setBusy(false);
        setError(signUpError.message);
        return;
      }
      trackPixel("CompleteRegistration", { content_name: "Member account", status: true });
      await joinInnerCircle({
        email: parsed.data.email,
        name: parsed.data.name,
        source: "member-signup",
        userId: data.user?.id ?? null,
      });
      if (data.user && (parsed.data.name || adConsent)) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          ...(parsed.data.name ? { full_name: parsed.data.name } : {}),
          ad_matching_consent: adConsent,
          ad_matching_consent_at: adConsent ? new Date().toISOString() : null,
        } as never);
      }
      setBusy(false);
      if (!data.session) {
        setNotice("Almost there: check your email to confirm your account.");
        return;
      }
      navigate(nextPath, { replace: true });
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setBusy(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    navigate(nextPath, { replace: true });
  };

  const google = async () => {
    setError(null);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth?next=${encodeURIComponent(nextPath)}`,
    });
    if (result.error) {
      setError("Google sign-in could not start. Please try again.");
      return;
    }
    if (result.redirected) return;
    navigate(nextPath, { replace: true });
  };

  const joining = mode === "signup";
  const turn = () => {
    setMode(joining ? "signin" : "signup");
    setError(null);
    setNotice(null);
  };
  return (
    <Frame>
      <PageSEO
        title="Members Sign In | Naira Flore"
        description="Sign in to your Naira Flore account for order history, saved pieces and Inner Circle first access to new jewellery."
        canonical="https://nairaflore.com/auth"
        noindex
      />
      <Paper title={joining ? "Become a member" : "Welcome back"} say="Your orders, your saved pieces, and first sight of every collection.">
        <form className="ca-fields" onSubmit={submit}>
          {joining && <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />}
          <Field label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={255} required />
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={joining ? "new-password" : "current-password"}
            maxLength={72}
            required
          />
          {joining && (
            <Agree checked={adConsent} onChange={(e) => setAdConsent(e.target.checked)}>
              Show me Naira Flore pieces on social media. Your email, and your phone number if you
              add one, are scrambled before they leave this site and shared with Meta only to match
              you. You can turn this off any time in your account.
            </Agree>
          )}
          {error && (
            <p className="ca-tells" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="ca-tells" role="status">
              {notice}
            </p>
          )}
          <button type="submit" className="ca-buy" disabled={busy}>
            {joining ? "Create my account" : "Sign in"}
          </button>
        </form>
        <button type="button" className="ca-buy ca-buy--line" onClick={google}>
          Continue with Google
        </button>
        <p className="ca-paper__under">
          {joining ? "Already a member? " : "New here? "}
          <button type="button" onClick={turn}>
            {joining ? "Sign in" : "Create an account"}
          </button>
        </p>
        <p className="ca-paper__under">
          <Link to="/innercircle">About the Inner Circle</Link>
        </p>
      </Paper>
    </Frame>
  );
};

export default Auth;
