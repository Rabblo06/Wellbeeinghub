import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import type { HubEvent } from "@/content/events";
import { categoryLabel } from "@/content/categories";
import { dayNumber, longDate, monthShort, timeRange, weekdayShort } from "@/lib/dates";

export function Availability({ event }: { event: HubEvent }) {
  if (event.spacesLeft === 0) return <span className="availability full">Fully booked</span>;
  const few = event.spacesLeft <= 5;
  return (
    <span className={`availability ${few ? "few" : ""}`}>
      {few ? `Only ${event.spacesLeft} places left` : `${event.spacesLeft} places left`}
    </span>
  );
}

/** One event as a row: big date, details, photo and a booking button. */
export function EventItem({ event }: { event: HubEvent }) {
  return (
    <li className="event-item">
      <p className="date-block" aria-hidden="true">
        <span>{weekdayShort(event.date)}</span>
        <strong>{dayNumber(event.date)}</strong>
        <span>{monthShort(event.date)}</span>
      </p>
      <div className="event-info">
        <p className="tag">{categoryLabel(event.category)}</p>
        <h3>
          <Link href={`/events/${event.slug}`}>{event.title}</Link>
        </h3>
        <p className="sr-only">{longDate(event.date)}</p>
        <ul className="meta">
          <li>
            <Clock aria-hidden="true" size={16} />
            {timeRange(event.start, event.end)}
          </li>
          <li>
            <MapPin aria-hidden="true" size={16} />
            {event.location}
          </li>
        </ul>
        <Availability event={event} />
      </div>
      <Image className="event-thumb" src={event.image} alt="" width={240} height={180} sizes="200px" />
      <div className="event-action">
        {event.spacesLeft > 0 ? (
          <Link className="btn btn-primary" href={`/book?event=${event.slug}`}>
            Book<span className="sr-only"> {event.title} on {longDate(event.date)}</span>
          </Link>
        ) : (
          <Link className="btn btn-secondary" href={`/events/${event.slug}`}>
            View<span className="sr-only"> {event.title} on {longDate(event.date)}</span>
          </Link>
        )}
      </div>
    </li>
  );
}
