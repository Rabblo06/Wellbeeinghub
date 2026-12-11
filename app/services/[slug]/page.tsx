import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventItem } from "@/components/EventItem";
import { categoryLabel } from "@/content/categories";
import { upcomingEvents } from "@/content/events";
import { getService, services } from "@/content/services";
import { todayInUk } from "@/lib/dates";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = getService((await params).slug);
  return service ? { title: service.title, description: service.summary } : {};
}

export default async function ServicePage({ params }: Props) {
  const service = getService((await params).slug);
  if (!service) notFound();
  const related = upcomingEvents(todayInUk())
    .filter((e) => e.serviceSlug === service.slug)
    .slice(0, 3);

  return (
    <article>
      <div className="container detail-hero">
        <div>
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link href="/services">Services</Link> / <Link href={`/services?category=${service.category}`}>{categoryLabel(service.category)}</Link>
          </nav>
          <h1>{service.title}</h1>
          <p className="lead">{service.summary}</p>
          <div className="button-row">
            {related.length > 0 && (
              <a href="#sessions" className="btn btn-primary">
                See upcoming sessions
              </a>
            )}
            <Link href="/contact?topic=Finding+support" className={`btn ${related.length ? "btn-secondary" : "btn-primary"}`}>
              Contact us about this
            </Link>
          </div>
        </div>
        <div className="detail-photo">
          <Image src={service.image} alt={service.imageAlt} fill priority sizes="(max-width: 900px) 100vw, 560px" />
        </div>
      </div>

      <div className="container detail-body">
        <div>
          <h2>What we offer</h2>
          <p>{service.description}</p>
          <ul className="ticks">
            {service.offers.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
          <h2>Who it’s for</h2>
          <p>{service.audience}</p>
          <h2>How to join</h2>
          <ol className="steps">
            {service.access.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        </div>
        <aside className="fact-panel" aria-label="Key information">
          <dl>
            <dt>When</dt>
            <dd>{service.when}</dd>
            <dt>Cost</dt>
            <dd>{service.cost}</dd>
            <dt>Questions?</dt>
            <dd>
              <a href={`tel:${site.phoneLink}`}>{site.phone}</a>
            </dd>
          </dl>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="section section-white" id="sessions" aria-labelledby="sessions-title">
          <div className="container">
            <h2 id="sessions-title">Upcoming sessions</h2>
            <ul className="event-list">
              {related.map((e) => (
                <EventItem key={e.slug} event={e} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}
