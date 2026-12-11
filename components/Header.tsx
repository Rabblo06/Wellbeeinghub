"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Menu, X } from "lucide-react";
import { navLinks } from "@/lib/site";
import { Logo } from "./Logo";

export function Header() {
  const path = usePathname();
  // The mobile menu is a native <dialog>: the browser traps focus inside it,
  // closes it with Escape and returns focus to the Menu button for us.
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  // Close the menu whenever the page changes.
  useEffect(close, [path]);

  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <header className="site-header">
      <div className="container header-row">
        <Logo />
        <nav aria-label="Main" className="desktop-nav">
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} aria-current={current(link.href)}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link href="/book" className="btn btn-primary btn-small header-cta">
          Book an event
        </Link>
        <button type="button" className="menu-button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          <Menu aria-hidden="true" size={22} />
          Menu
        </button>
      </div>

      <dialog ref={menu} className="mobile-menu" aria-label="Menu">
        <div className="container header-row">
          <Logo />
          <button type="button" className="menu-button" onClick={close} autoFocus>
            <X aria-hidden="true" size={22} />
            Close
          </button>
        </div>
        <nav aria-label="Mobile" className="container">
          <ul>
            <li>
              <Link href="/" onClick={close} aria-current={path === "/" ? "page" : undefined}>
                Home
              </Link>
            </li>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={close} aria-current={current(link.href)}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/book" onClick={close} className="btn btn-primary btn-block">
            Book an event
          </Link>
        </nav>
      </dialog>
    </header>
  );
}
