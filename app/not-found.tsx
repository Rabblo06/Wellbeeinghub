import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container narrow not-found">
      <h1>We can’t find that page</h1>
      <p className="lead">The link may be old, or the address may have a typo. These will get you back on track.</p>
      <div className="button-row">
        <Link href="/" className="btn btn-primary">
          Go to the home page
        </Link>
        <Link href="/services" className="btn btn-secondary">
          Explore Services
        </Link>
        <Link href="/events" className="btn btn-secondary">
          Find an Event
        </Link>
      </div>
    </div>
  );
}
