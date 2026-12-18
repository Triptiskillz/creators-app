"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "./api";

// Unavailable days are stored as "2026-10-15"; the screens work with Date objects.
export const toDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const toDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Loads the logged-in creator's bookings from /api/bookings (data/bookings.json).
// Not logged in → log-in page.
export function useBookings() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api("/api/bookings", { method: "GET" }).then(({ ok, status, data }) => {
      if (!alive) return;
      if (status === 401) return router.replace("/log-in");
      if (!ok) return setError(data.error || "Couldn't load your bookings. Refresh to try again.");
      setData({
        ...data,
        availability: {
          ...data.availability,
          unavailable: data.availability.unavailable.map((u) => ({ ...u, start: toDate(u.start), end: toDate(u.end) })),
        },
        bookedCalls: data.bookedCalls.map((c) => ({ ...c, date: toDate(c.date) })),
      });
    });
    return () => { alive = false; };
  }, [router]);

  return { data, setData, error };
}
