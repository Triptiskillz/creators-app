import { notFound } from "next/navigation";
import { findByUsername } from "@/lib/users";
import { getBookings } from "@/lib/bookingsStore";
import { offersFor, openDays } from "@/lib/publicBooking";
import BookingForm from "./BookingForm";

const ACCENTS = { Purple: "#5b2eff", Charcoal: "#111113", Orange: "#ff5a0a", Red: "#ee2a24" };

export async function generateMetadata({ params }) {
  const { username } = await params;
  const creator = await findByUsername(username);
  return { title: creator ? `Book a call with ${creator.profile.first} ${creator.profile.last}` : "Booking page not found" };
}

// The creator's public booking page — the link on "Your booking page".
// Anyone can open it; no login needed.
export default async function PublicBookingPage({ params }) {
  const { username } = await params;
  const creator = await findByUsername(username);
  if (!creator) notFound();

  const bookings = await getBookings(creator.id);
  const offers = bookings.setUp ? offersFor(bookings.availability) : [];
  const days = Object.fromEntries(offers.map((o) => [o.type, openDays(bookings, o.duration)]));
  const { first, last, avatar } = creator.profile;

  return (
    <main className="bk-page" style={{ "--accent": ACCENTS[creator.site?.color] || "#111113" }}>
      <section className="bk-card">
        <header className="bk-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {avatar ? <img src={avatar} alt="" className="bk-avatar" /> : <span className="bk-avatar">{first[0]}{last[0]}</span>}
          <div>
            <h1>{first} {last}</h1>
            <p>@{username} · Book a 1:1 call</p>
          </div>
        </header>

        {offers.length === 0 ? (
          <p className="bk-empty">{first} isn&apos;t taking bookings right now. Check back soon.</p>
        ) : (
          <BookingForm username={username} first={first} offers={offers} days={days} timezone={bookings.availability.timezone} />
        )}
      </section>
      <p className="bk-foot">Powered by Creators.app</p>
    </main>
  );
}
