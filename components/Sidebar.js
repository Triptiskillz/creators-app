"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bolt, Book, Calendar, Chart, Chevron, ChevronDown, ChevronUp, Handshake, Home, LogOut, Message, Photos, UserSm, Wallet } from "./Icons";
import { api } from "@/lib/api";
import { clearMe, fullName, initials, useMe } from "@/lib/useMe";

const SECTIONS = [
  { label: "Overview", items: [
    { name: "Home", href: "/home", icon: Home, match: "/home" },
    { name: "Bookings", href: "/bookings/calls", icon: Calendar, match: "/bookings" },
    { name: "Messages", href: "#", icon: Message },
    { name: "Analytics", href: "#", icon: Chart },
  ]},
  { label: "Main", items: [
    { name: "Brands & Work", href: "#", badge: 3, icon: Handshake },
    { name: "DM Automation", href: "#", icon: Bolt },
    { name: "Scheduling Posts", href: "#", icon: Photos },
  ]},
  { label: "More", items: [
    { name: "Wallet & Earnings", href: "#", icon: Wallet },
    { name: "Learn & Earn", href: "#", icon: Book },
  ]},
];

// onNavigate(event, href) lets a page stop navigation (e.g. unsaved changes).
export default function Sidebar({ onNavigate }) {
  const pathname = usePathname();
  const { user, loading } = useMe();
  const username = user?.profile?.username;
  return (
    <aside className="sidebar">
      <Link href="/home" className="brand" onClick={(e) => onNavigate?.(e, "/home")}><span className="brand-mark" /> Creators.app</Link>

      <p className="side-label" style={{ marginTop: 0 }}>Your website</p>
      <Link href="/onboarding/website" className="site-pill" onClick={(e) => onNavigate?.(e, "/onboarding/website")}>
        <Avatar user={user} loading={loading} />
        <span style={{ flex: 1 }} className="truncate">{loading ? <span className="skel" style={{ width: 120, height: 14 }} /> : `creators.app/${username || "you"}`}</span>
        <Chevron />
      </Link>

      {SECTIONS.map((sec) => (
        <nav key={sec.label}>
          <p className="side-label">{sec.label}</p>
          {sec.items.map((it) => {
            const href = it.href;
            const active = it.match && pathname.startsWith(it.match);
            const Icon = it.icon;
            return (
              <Link key={it.name} href={href} className={`nav-item${active ? " active" : ""}`}
                onClick={(e) => { if (href === "#") e.preventDefault(); else onNavigate?.(e, href); }}>
                <span className="nav-icon"><Icon /></span>
                {it.name}
                {it.badge && <span className="badge">{it.badge}</span>}
              </Link>
            );
          })}
        </nav>
      ))}

      <UserMenu user={user} loading={loading} onNavigate={onNavigate} />
    </aside>
  );
}

function Avatar({ user, loading }) {
  if (loading) return <span className="avatar skel-avatar" />;
  // eslint-disable-next-line @next/next/no-img-element
  if (user?.profile?.avatar) return <img className="avatar" src={user.profile.avatar} alt="" />;
  return <span className="avatar">{initials(user)}</span>;
}

// Bottom-left user card (name + email) — click to open the menu with Log out.
function UserMenu({ user, loading, onNavigate }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  const logOut = async (e) => {
    // Pages with unsaved changes (availability) can stop this and ask first
    onNavigate?.(e, "/log-in");
    if (e.defaultPrevented) return setOpen(false);
    setBusy(true);
    await api("/api/auth/logout");
    clearMe();
    router.replace("/log-in");
  };

  return (
    <div className="user-wrap" ref={ref}>
      {open && (
        <div className="popover menu user-menu" role="menu">
          <Link role="menuitem" href="/onboarding/profile?edit=1" onClick={(e) => { setOpen(false); onNavigate?.(e, "/onboarding/profile?edit=1"); }}><UserSm /> Edit profile</Link>
          <hr />
          <button role="menuitem" className="danger" onClick={logOut} disabled={busy}><LogOut /> {busy ? "Logging out…" : "Log out"}</button>
        </div>
      )}
      <button type="button" className="user-card" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}>
        <Avatar user={user} loading={loading} />
        <div style={{ minWidth: 0, flex: 1, textAlign: "left" }}>
          {loading ? <span className="skel" style={{ width: 90, height: 14 }} /> : (
            <>
              <b className="truncate" style={{ display: "block", fontSize: 14, fontWeight: 500 }}>{fullName(user) || "Not logged in"}</b>
              <small className="truncate">{user?.profile ? user.email || user.phone : ""}</small>
            </>
          )}
        </div>
        <span className="user-chevrons"><ChevronUp /><ChevronDown /></span>
      </button>
    </div>
  );
}
