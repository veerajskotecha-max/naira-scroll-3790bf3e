import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Paper, { Agree, Field } from "@/components/calm/Paper";
import { whatsApp } from "@/components/calm/shop/asks";
import Frame from "@/components/calm/shop/Frame";
import { Read } from "@/components/calm/shop/Reads";
import JoinInnerCircleForm from "@/components/members/JoinInnerCircleForm";
import PageSEO from "@/components/PageSEO";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/contexts/WishlistContext";

type MemberOrder = {
  id: string;
  created_at: string;
  item_count: number;
  total: number;
  status: string;
  items: { name?: string; quantity?: number; image?: string }[] | null;
};

const Account = () => {
  const navigate = useNavigate();
  const { user, profile, loading, refreshProfile, signOut } = useAuth();
  const { totalItems: savedCount, setDrawerOpen: openWishlist } = useWishlist();
  const [orders, setOrders] = useState<MemberOrder[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [form, setForm] = useState({ full_name: "", phone: "", birthday: "", city: "", ads: false });

  useEffect(() => {
    if (!loading && !user) navigate("/auth", { replace: true });
  }, [loading, user, navigate]);

  useEffect(() => {
    setForm({
      full_name: profile?.full_name ?? "",
      phone: profile?.phone ?? "",
      birthday: profile?.birthday ?? "",
      city: profile?.city ?? "",
      ads: Boolean(profile?.ad_matching_consent),
    });
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("member_orders")
      .select("id, created_at, item_count, total, status, items")
      .order("created_at", { ascending: false })
      .then(({ data }) => setOrders((data as MemberOrder[]) ?? []));
  }, [user]);

  const firstName = useMemo(() => {
    const source = profile?.full_name || user?.user_metadata?.full_name || user?.email || "";
    return String(source).split(/[ @]/)[0];
  }, [profile, user]);

  const referral = useMemo(
    () => (user ? `NF-${user.id.replace(/[^a-z0-9]/gi, "").slice(0, 5).toUpperCase()}` : ""),
    [user],
  );

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSavedNote(null);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: form.full_name.trim().slice(0, 80) || null,
      phone: form.phone.trim().slice(0, 20) || null,
      birthday: form.birthday || null,
      city: form.city.trim().slice(0, 60) || null,
      ad_matching_consent: form.ads,
      ad_matching_consent_at: form.ads ? new Date().toISOString() : null,
    } as never);
    setSaving(false);
    setSavedNote(error ? "Could not save, please try again." : "Saved.");
    if (!error) await refreshProfile();
  };

  if (loading || !user)
    return (
      <Frame>
        <Paper title="Your account" />
      </Frame>
    );

  return (
    <Frame>
      <PageSEO
        title="My Naira Flore Account"
        description="Your Naira Flore members portal — order history, saved pieces, Inner Circle first access and private styling."
        canonical="https://nairaflore.com/account"
        noindex
      />
      <Paper title={`Hello, ${firstName || "friend"}`}>
        <section aria-labelledby="my-orders">
          <h2 className="ca-h" id="my-orders">
            My orders
          </h2>
          {orders && orders.length > 0 ? (
            <ul className="ca-rows">
              {orders.map((o) => (
                <li key={o.id}>
                  <p>
                    {new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    <small>
                      {o.item_count} {o.item_count === 1 ? "piece" : "pieces"} · {(o.items ?? []).map((i) => i?.name).filter(Boolean).slice(0, 2).join(", ") || "Order"}
                    </small>
                  </p>
                  <span className="ca-price">₹{Number(o.total).toLocaleString("en-IN")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ca-tells" role="status">
              {orders && "No orders here yet."}
            </p>
          )}
          {orders?.length === 0 && (
            <Link className="ca-buy" to="/jewellery">
              Shop all
            </Link>
          )}
          <Link className="ca-buy ca-buy--line" to="/track-order">
            Track an order
          </Link>
        </section>

        <section aria-label="My account">
          <div className="ca-reads">
            <Read title="Wishlist" say={savedCount > 0 ? `${savedCount} ${savedCount === 1 ? "piece" : "pieces"} saved` : undefined}>
              {savedCount === 0 && <p>Nothing saved yet. Tap the heart on any piece to keep it here.</p>}
              <button type="button" className="ca-buy ca-buy--line" onClick={() => openWishlist(true)}>
                Open my wishlist
              </button>
            </Read>
            <Read title="My details">
              <form className="ca-fields" onSubmit={saveProfile}>
                <Field label="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} autoComplete="name" maxLength={80} />
                <Field label="Phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" maxLength={20} />
                <Field label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} autoComplete="address-level2" maxLength={60} />
                <Field label="Birthday, for your gift" type="date" value={form.birthday} onChange={(e) => setForm({ ...form, birthday: e.target.value })} />
                <Agree checked={form.ads} onChange={(e) => setForm({ ...form, ads: e.target.checked })}>
                  Show me Naira Flore pieces on social media. Your email, and your phone number if you
                  add one, are scrambled before they leave this site and shared with Meta only to match
                  you.
                </Agree>
                <button type="submit" className="ca-buy" disabled={saving}>
                  Save
                </button>
                <p className="ca-tells" role="status">
                  {savedNote}
                </p>
              </form>
            </Read>
            <Read title="Private styling">
              <p>Tell us the occasion and we will put a small edit together for you.</p>
              <a className="ca-buy ca-buy--line" href={whatsApp("Hi Naira Flore, I'd like to book a private styling appointment.")} target="_blank" rel="noopener noreferrer">
                Book an appointment
              </a>
            </Read>
            <Read title="Early access" say="Coming soon">
              <p>Members see the next collection, and can reserve from it, a full week before anyone else.</p>
              <JoinInnerCircleForm source="account-prelaunch" withName={false} cta="Reserve my early access" />
            </Read>
            <Read title="My code to share" say="Coming soon">
              <p>Share it with a friend. When rewards open, both of you receive a members-only gift.</p>
              <p className="ca-code">{referral}</p>
            </Read>
          </div>
          <button
            type="button"
            className="ca-link ca-paper__out"
            onClick={async () => {
              await signOut();
              navigate("/");
            }}
          >
            Sign out
          </button>
        </section>
      </Paper>
    </Frame>
  );
};

export default Account;
