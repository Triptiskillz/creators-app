"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, ChevronDown, Image, Link2, Send } from "@/components/Icons";
import { api } from "@/lib/api";
import { fullName, initials, setMe, useMe } from "@/lib/useMe";

const COLORS = [
  { name: "Purple", value: "#5b2eff" },
  { name: "Charcoal", value: "#111113" },
  { name: "Orange", value: "#ff5a0a" },
  { name: "Red", value: "#ee2a24" },
];
const FONTS = [
  { name: "Geist", css: "var(--font-geist)" },
  { name: "Figtree", css: "var(--font-figtree)" },
  { name: "DM Sans", css: "var(--font-dmsans)" },
  { name: "Urbanist", css: "var(--font-urbanist)" },
];

// 3g — Your Website (Preview + Customize) — New
export default function WebsitePage() {
  const router = useRouter();
  const [color, setColor] = useState(COLORS[0]);
  const [font, setFont] = useState(FONTS[0]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const { user } = useMe();
  const profile = user?.profile;

  // Start from the look this user saved before
  useEffect(() => {
    if (!user?.site) return;
    setColor(COLORS.find((c) => c.name === user.site.color) || COLORS[0]);
    setFont(FONTS.find((f) => f.name === user.site.font) || FONTS[0]);
  }, [user]);

  const finish = async () => {
    setSaving(true);
    const { ok, data } = await api("/api/me/site", { method: "PUT", body: { color: color.name, font: font.name } });
    if (!ok) { setSaving(false); return setSaveError(data.error || "Couldn't save. Please try again."); }
    setMe(data.user);
    router.push("/home");
  };

  const name = fullName(user);
  const username = profile?.username || "";

  return (
    <div className="site-page" style={{ "--accent": color.value }}>
      <header className="site-head">
        <h1>Here&apos;s your website</h1>
        <p>Preview and customize the look — you can always change this later.</p>
      </header>

      <div className="site-grid">
        {/* Live preview */}
        <div className="browser" aria-label="Website preview">
          <div className="browser-bar">
            <span className="dots3"><i /><i /><i /></span>
            <span className="url">creators.app/{username}</span>
          </div>
          <div className="browser-body" style={{ fontFamily: `${font.css}, sans-serif` }}>
            <nav className="pv-nav">
              <span className="pv-tab on">Home</span><span className="pv-tab">Exclusive</span>
              <span style={{ flex: 1 }} />
              <span className="pv-login">Log In</span>
              <span className="pv-btn">Join</span>
              <span className="pv-share"><Send /></span>
            </nav>
            <div className="pv-grid">
              <div>
                <div className="pv-profile">
                  <div className="pv-cover" />
                  <div className="pv-avatar">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {profile?.avatar ? <img src={profile.avatar} alt="" /> : <span>{initials(user)}</span>}
                  </div>
                  <b className="pv-name">{name}</b>
                  <p className="pv-bio">Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me build a life that feels good, one mindful step at a time <span>see more</span></p>
                  <div className="pv-cta"><span className="pv-btn">Send Enquiry</span><span className="pv-btn ghost">Connect <ChevronDown size={10} /></span></div>
                </div>
                <div className="pv-highlights">
                  <b>Highlights</b>
                  <div>{["Yoga", "Recipes", "Studio", "Q&A", "Travel"].map((h) => <span key={h}><i />{h}</span>)}</div>
                </div>
              </div>

              <div className="pv-feed">
                <div className="pv-filters"><span className="on">All</span><span>Members Only</span><span>Public</span></div>
                <b className="pv-small">Recent</b>
                <p className="pv-tiny">📌 Pinned · 1h ago</p>
                <div className="pv-mosaic">
                  <span className="big"><Image /></span><span><Image /></span><span><Image /></span><span><Image /></span><span className="more">+3</span>
                </div>
                <p className="pv-post">Sunday market haul + what&apos;s in my studio bag this week</p>
                <p className="pv-tiny">2h ago</p>
                <p className="pv-post">Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students&apos; bodies, rest is a practice not a reward, and the…</p>
                <p className="pv-tiny">5h ago</p>
                <div className="pv-mosaic two"><span className="big"><Image /></span><span><Image /></span><span><Image /></span></div>
                <p className="pv-post">Studio shoot</p>
              </div>

              <div className="pv-side">
                <div className="pv-event">
                  <span className="pv-event-tag">● Upcoming event</span>
                  <b>Live Q&amp;A: Building a Slow Morning Routine</b>
                  <span className="pv-event-btn">Set Reminder</span>
                </div>
                <div className="pv-subs-head"><b>Subscriptions</b><span>View all ›</span></div>
                {[["Community", "₹199", "Community posts & Lives"], ["Inner Circle", "₹599", "Everything + 1:1 access"]].map(([t, p, d]) => (
                  <div className="pv-sub" key={t}>
                    <b>{t}</b>
                    <p><strong>{p}</strong> /mo</p>
                    <small>{d}</small>
                    <span className="pv-btn block">Subscribe</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Customize */}
        <div className="site-side">
          <section className="site-card">
            <h2>Make it yours</h2>
            <p className="muted">Pick a look for your site. You can change this anytime.</p>

            <p className="site-label">Color</p>
            <div className="swatches" role="radiogroup" aria-label="Color">
              {COLORS.map((c) => (
                <button type="button" key={c.name} role="radio" aria-checked={color.name === c.name} className={`swatch${color.name === c.name ? " on" : ""}`} onClick={() => setColor(c)}>
                  <span style={{ background: c.value }} />
                  {c.name}
                </button>
              ))}
            </div>

            <p className="site-label">Font</p>
            <div className="fonts" role="radiogroup" aria-label="Font">
              {FONTS.map((f) => (
                <button type="button" key={f.name} role="radio" aria-checked={font.name === f.name} className={`font-opt${font.name === f.name ? " on" : ""}`} onClick={() => setFont(f)}>
                  <span style={{ fontFamily: f.css }}>Aa</span> {f.name}
                </button>
              ))}
            </div>
          </section>

          <section className="site-card perks">
            <p><Image size={16} /> Post exclusive content for your subscribers</p>
            <p><Card size={16} /> Sell memberships &amp; one-off unlocks</p>
            <p><Link2 size={16} /> Replace every other bio link with this one</p>
          </section>
        </div>
      </div>

      <div className="site-actions">
        <button className="btn btn-accent btn-xl" onClick={finish} disabled={saving}>{saving ? "Saving…" : "Complete Building the Website"}</button>
        <button className="btn btn-outline btn-xl" onClick={() => router.push("/home")}>Skip to Dashboard</button>
        {saveError && <p className="error" role="alert">{saveError}</p>}
      </div>
    </div>
  );
}
