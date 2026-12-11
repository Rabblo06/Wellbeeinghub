import Link from "next/link";
import { site } from "@/lib/site";

/** The wordmark: three nested curves (a nest) beside the name. */
export function Logo() {
  return (
    <Link href="/" className="logo">
      <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#14285c" />
        <g fill="none" stroke="#bde0f0" strokeWidth="2.4" strokeLinecap="round">
          <path d="M8 18c1 8.500 6 13 12 13s11-4.500 12-13" />
          <path d="M13 18c.6 4.800 3.400 7.600 7 7.600s6.400-2.800 7-7.600" />
        </g>
        <circle cx="20" cy="15" r="3.600" fill="#fbe555" />
      </svg>
      <span>{site.name}</span>
    </Link>
  );
}
