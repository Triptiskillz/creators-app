import Link from "next/link";
import AppShell from "@/components/AppShell";
import { ArrowUpRight, Calendar, Check } from "@/components/Icons";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";
import { getBookings } from "@/lib/bookingsStore";

// Home — the "Landing Page for first time users". First-time creators land here after
// logging in; the steps tick off once availability is saved (data/bookings.json → setUp).
export default async function HomePage() {
  const user = await currentUser();
  if (!user) redirect("/log-in");
  if (!user.profile) redirect("/onboarding/profile");
  const { setUp } = await getBookings(user.id);

  return (
    <AppShell>
        <h1 className="page-title">Welcome, {user.profile.first}</h1>
        <p className="page-sub">Get booked for 1:1 calls by fans and brands.</p>

        <section className="hero">
          <div className="rings" aria-hidden="true">
            <span style={{ width: "100%", height: "100%" }} />
            <span style={{ width: "72%", height: "72%" }} />
            <span style={{ width: "44%", height: "44%" }} />
          </div>
          <div style={{ position: "relative" }}>
            <p className="eyebrow">Bookings · 1:1 calls</p>
            <h2>Get paid for your time,<br />and let brands come to you</h2>
            <p>Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
            <Link href={setUp ? "/bookings/calls" : "/bookings/availability"} className="btn btn-white">{setUp ? "Go to bookings" : "Set up bookings"} <ArrowUpRight /></Link>
            <small>Takes about 3 minutes. Nothing goes live until you share your link.</small>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="req-card">
              <div className="req-top">
                <span className="avatar">P</span>
                <div><b>Priya Sharma</b><small>Video · 30 min · Thu 4:00 PM</small></div>
                <span className="req-price">₹1,500</span>
              </div>
              <div className="req-actions">
                <button className="btn btn-outline btn-sm">Decline</button>
                <button className="btn btn-primary btn-sm">Accept</button>
              </div>
            </div>
            <span className="collab-pill">🤝 Nike wants a collab call</span>
          </div>
        </section>

        <section className="steps">
          <div className="steps-head">
            <span>Get started · 2 steps · 1 optional</span>
            <span className="progress"><i className={setUp ? "done" : ""} /><i /> {setUp ? 1 : 0} of 2 done</span>
          </div>
          <div className="steps-body">
            <div className="step">
              <div className={`step-num${setUp ? " done" : ""}`}>{setUp ? <Check /> : 1}</div>
              <h3>Set your hours &amp; prices</h3>
              <p>Pick when people can book you and what each call costs — all on one page.</p>
              <Link href="/bookings/availability" className={`btn btn-sm ${setUp ? "btn-outline" : "btn-primary"}`}><Calendar /> {setUp ? "Edit hours & prices" : "Set hours & prices"}</Link>
            </div>
            <div className="step">
              <div className="step-num">2</div>
              <h3>Let AI take brand calls <span className="tag">Optional</span></h3>
              <p>Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
            </div>
          </div>
        </section>
    </AppShell>
  );
}
