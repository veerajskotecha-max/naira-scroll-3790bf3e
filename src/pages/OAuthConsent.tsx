import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Bare from "@/components/calm/shop/Bare";
import PageSEO from "@/components/PageSEO";
import { supabase } from "@/integrations/supabase/client";

/* The fields this page reads from the authorization server's answers. */
type AuthorizationData = {
  redirect_url?: string;
  redirect_to?: string;
  client?: { name?: string };
} | null;

type OAuthNamespace = {
  getAuthorizationDetails: (id: string) => Promise<{ data: AuthorizationData; error: { message: string } | null }>;
  approveAuthorization: (id: string) => Promise<{ data: AuthorizationData; error: { message: string } | null }>;
  denyAuthorization: (id: string) => Promise<{ data: AuthorizationData; error: { message: string } | null }>;
};

const oauth = () => (supabase.auth as unknown as { oauth: OAuthNamespace }).oauth;

const OAuthConsent = () => {
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [details, setDetails] = useState<AuthorizationData>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!authorizationId) {
        setError("Missing authorization_id");
        return;
      }
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        const next = window.location.pathname + window.location.search;
        window.location.href = "/auth?next=" + encodeURIComponent(next);
        return;
      }
      const { data, error: detailsError } = await oauth().getAuthorizationDetails(authorizationId);
      if (!active) return;
      if (detailsError) {
        setError(detailsError.message);
        return;
      }
      const immediate = data?.redirect_url ?? data?.redirect_to;
      if (immediate && !data?.client) {
        window.location.href = immediate;
        return;
      }
      setDetails(data);
    })();
    return () => {
      active = false;
    };
  }, [authorizationId]);

  const decide = async (approve: boolean) => {
    setBusy(true);
    const { data, error: decisionError } = approve
      ? await oauth().approveAuthorization(authorizationId)
      : await oauth().denyAuthorization(authorizationId);
    if (decisionError) {
      setBusy(false);
      setError(decisionError.message);
      return;
    }
    const target = data?.redirect_url ?? data?.redirect_to;
    if (!target) {
      setBusy(false);
      setError("No redirect returned by the authorization server.");
      return;
    }
    window.location.href = target;
  };

  const clientName = details?.client?.name ?? "this application";

  return (
    <Bare title={error ? "Something went wrong" : details ? `Connect ${clientName}` : "Loading authorization request…"}>
      {/* Without a head of its own the page kept the homepage's, canonical and
          "index" included, in every state: the error one is what a crawler gets. */}
      <PageSEO
        title="Authorize access"
        description="Approve or deny an app's access to your Naira Flore account."
        noindex
      />
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        details && (
          <>
            <p>
              {clientName} is asking to use your Naira Flore account. It will be able to browse the
              catalogue and read your profile and orders as you.
            </p>
            <button type="button" className="ca-buy" disabled={busy} onClick={() => decide(true)}>
              Approve
            </button>
            <button type="button" className="ca-buy ca-buy--line" disabled={busy} onClick={() => decide(false)}>
              Deny
            </button>
          </>
        )
      )}
    </Bare>
  );
};

export default OAuthConsent;
