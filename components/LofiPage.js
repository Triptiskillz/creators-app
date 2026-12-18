"use client";
import { useState } from "react";
import Link from "next/link";
import { X } from "./Icons";

const LINKS = ["Nav 1", "Nav 2", "Nav 3", "Nav 4"];

// The lo-fi landing page from Figma: nav bar (logo block, Nav 1–4,
// "Join as a Creator"), eyebrow, headline and a grey hero block.
// Used as-is on "/" and blurred behind the auth cards.
// Below 768px the links move into a hamburger menu.
export default function LofiPage({ interactive = false }) {
  const [open, setOpen] = useState(false);
  const Item = ({ children, ...rest }) =>
    interactive ? <Link href="/" onClick={() => setOpen(false)} {...rest}>{children}</Link> : <span {...rest}>{children}</span>;
  const Cta = ({ className }) =>
    interactive
      ? <Link href="/sign-in" className={className}>Join as a Creator</Link>
      : <span className={className}>Join as a Creator</span>;

  return (
    <div className="lofi">
      <nav className={`lofi-nav${open ? " open" : ""}`}>
        <span className="lofi-logo" />
        <div className="lofi-links">
          {LINKS.map((n) => <Item key={n}>{n}</Item>)}
        </div>
        <Cta className="lofi-cta" />
        <button
          type="button"
          className="lofi-burger"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          tabIndex={interactive ? 0 : -1}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} /> : <span className="lofi-burger-lines"><i /><i /><i /></span>}
        </button>
        {open && (
          <div className="lofi-drawer">
            {LINKS.map((n) => <Item key={n} className="lofi-drawer-link">{n}</Item>)}
            <Cta className="lofi-cta block" />
          </div>
        )}
      </nav>
      <section className="lofi-hero">
        <p className="lofi-eyebrow">Placeholder eyebrow text</p>
        <h1 className="lofi-title">Lo-Fi Dummy Headline Goes Here</h1>
        <div className="lofi-block" />
      </section>
    </div>
  );
}
