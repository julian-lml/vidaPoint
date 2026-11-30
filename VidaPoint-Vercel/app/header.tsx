"use client";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Brand, Cta } from "./brand";
const links = [
  ["Find your state", "/#states"],
  ["How it works", "/#how"],
  ["FAQs", "/#questions"],
];
export default function Header({ form = false }: { form?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="header">
      <div className="container nav">
        <Brand />
        {!form && (
          <>
            <nav className="desktop-nav" aria-label="Main">
              {links.map(([label, to]) => (
                <a key={to} href={to}>
                  {label}
                </a>
              ))}
            </nav>
            <div className="nav-actions">
              <Cta />
              <button
                className="hamburger"
                aria-label={open ? "Close navigation" : "Open navigation"}
                aria-expanded={open}
                aria-controls="mobile-links"
                onClick={() => setOpen(!open)}
              >
                {open ? <X /> : <Menu />}
              </button>
            </div>
          </>
        )}
        {form && (
          <a className="back-link" href="/">
            Back to home
          </a>
        )}
        {open && (
          <nav id="mobile-links" aria-label="Mobile">
            {links.map(([label, to]) => (
              <a key={to} href={to} onClick={() => setOpen(false)}>
                {label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
