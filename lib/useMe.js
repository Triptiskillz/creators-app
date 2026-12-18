"use client";
import { useEffect, useState } from "react";
import { api } from "./api";

// The logged-in user from /api/me, shared by every component on the page
// (one request, not one per component).
let cached = null;   // { user } once loaded
let pending = null;  // the in-flight request
const listeners = new Set();

function fetchMe() {
  pending ||= api("/api/me", { method: "GET" }).then(({ ok, data }) => {
    cached = { user: ok ? data.user : null };
    pending = null;
    listeners.forEach((fn) => fn(cached));
    return cached;
  });
  return pending;
}

export function useMe() {
  const [state, setState] = useState(cached);
  useEffect(() => {
    listeners.add(setState);
    if (!cached) fetchMe();
    return () => listeners.delete(setState);
  }, []);
  return { user: state?.user ?? null, loading: !state };
}

// Call after the profile/site changes so everything re-renders with new data.
export function setMe(user) {
  cached = { user };
  listeners.forEach((fn) => fn(cached));
}

// After logout: forget the user.
export function clearMe() {
  cached = null;
}

// Display helpers
export const fullName = (u) => (u?.profile ? `${u.profile.first} ${u.profile.last}` : u?.email || u?.phone || "");
export const initials = (u) =>
  u?.profile ? `${u.profile.first[0]}${u.profile.last[0]}`.toUpperCase() : (u?.email || u?.phone || "?").replace(/\W/g, "")[0]?.toUpperCase() || "?";
