import Link from "next/link";
import { navLinks, site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="urgent">
          <h2>Need help right now?</h2>
          <p>
            Call <a href="tel:999">999</a> in an emergency, <a href="tel:111">NHS 111</a> for urgent medical advice, or Samaritans free
            on <a href="tel:116123">116 123</a>, day or night.
          </p>
        </div>
        <div className="footer-grid">
          <div>
            <p className="footer-name">{site.name}</p>
            <p>{site.description}</p>
          </div>
          <nav aria-label="Footer">
            <h2>Explore</h2>
            <ul>
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/book">Book an event</Link>
              </li>
            </ul>
          </nav>
          <div>
            <h2>Visit us</h2>
            <address>
              {site.address.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          </div>
          <div>
            <h2>Get in touch</h2>
            <ul>
              <li>
                <a href={`tel:${site.phoneLink}`}>{site.phone}</a>
              </li>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <p>
            {site.name} is a fictional organisation made for a demonstration website. Its events, people and contact details are
            demonstration content.
          </p>
          <ul>
            <li>
              <Link href="/accessibility">Accessibility</Link>
            </li>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
