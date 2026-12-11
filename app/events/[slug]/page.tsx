import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Availability } from "@/components/EventItem";
import { categoryLabel } from "@/content/categories";
import { events, getEvent } from "@/content/events";
import { longDate, timeRange, todayInUk } from "@/lib/dates";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = getEvent((await params).slug);
  return event ? { title: `${event.title}, ${longDate(event.date)}`, description: event.summary } : {};
}

export default async function EventPage({ params }: Props) {
  const event = getEvent((await params).slug);
  if (!event) notFound();
  const past = event.date < todayInUk();
  const bookable = !past && event.spacesLeft > 0;

  return (
    <article>
      <div className="container detail-hero">
        <div>
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link href="/events">Events</Link> / <Link href={`/events?category=${event.category}`}>{categoryLabel(event.category)}</Link>
          </nav>
          <h1>{event.title}</h1>
          <p className="lead">{event.summary}</p>
        </div>
        <div className="detail-photo">
          <Image src={event.image} alt={event.imageAlt} fill priority sizes="(max-width: 900px) 100vw, 560px" />
        </div>
      </div>

      <div className="container detail-body">
        <div>
          <h2>About this event</h2>
          <p>{event.description}</p>
          <h2>What to bring</h2>
          <p>{event.bring}</p>
          <h2>Accessibility</h2>
          <p>
            {event.access} If you need anything else, <Link href="/contact?topic=Accessibility">let us know</Link>.
          </p>
          <p>
            <Link href={`/services/${event.serviceSlug}`}>Learn about the service behind this event</Link>
          </p>
        </div>
        <aside className="fact-panel" aria-label="Date, place and booking">
          <dl>
            <dt>Date</dt>
            <dd>{longDate(event.date)}</dd>
            <dt>Time</dt>
            <dd>{timeRange(event.start, event.end)}</dd>
            <dt>Location</dt>
            <dd>{event.location}</dd>
            <dt>Cost</dt>
            <dd>Free</dd>
          </dl>
          {past ? <p>This event has already happened.</p> : <Availability event={event} />}
          {bookable ? (
            <Link href={`/book?event=${event.slug}`} className="btn btn-primary btn-block">
              Book your place
            </Link>
          ) : (
            <Link href={`/events?category=${event.category}`} className="btn btn-secondary btn-block">
              Find another date
            </Link>
          )}
          <p className="demo-note">Availability is demonstration data.</p>
        </aside>
      </div>
    </article>
  );
}
