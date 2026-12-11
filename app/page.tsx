import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { CategoryIcon } from "@/components/CategoryIcon";
import { EventItem } from "@/components/EventItem";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { ActivityMarquee } from "@/components/home/ActivityMarquee";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Reveal } from "@/components/Reveal";
import { articles } from "@/content/articles";
import { categories, type CategoryId } from "@/content/categories";
import { upcomingEvents } from "@/content/events";
import { dayNumber, monthShort, clock, longDate, todayInUk } from "@/lib/dates";
import { site } from "@/lib/site";

// Rebuild at most once an hour so past events drop off the list.
export const revalidate = 3600;

// The six categories, shown as two rows inside the navy panel.
const groups: { title: string; text: string; ids: CategoryId[] }[] = [
  { title: "Look after yourself", text: "Body and mind, at whatever pace suits you.", ids: ["mental", "physical", "healthy"] },
  { title: "Find your people", text: "Company and practical help from neighbours.", ids: ["family", "social", "support"] },
];

export default function HomePage() {
  const upcoming = upcomingEvents(todayInUk());
  const next = upcoming[0];
  const [lead, ...moreNews] = articles;

  return (
    <>
      <section className="hero">
        <div className="hero-bg">
          <Image
            src="/images/hero-ridge-blue.jpg"
            alt="A group of friends standing together on a ridge, talking as the sun sets behind them"
            fill
            priority
            sizes="(max-width: 700px) 200vw, 100vw"
          />
        </div>

        <div className="hero-content">
          <h1>
            <span>Better wellbeing</span> <span className="soft">starts together.</span>
          </h1>
          <p className="hero-lead">
            {site.name} is {site.town}’s community wellbeing hub. Find free support, join an activity or simply meet people nearby.
          </p>
          {/* A plain form, so it works even before JavaScript has loaded. */}
          <form action="/services" className="hero-search" role="search">
            <label htmlFor="hero-q">What would help you today?</label>
            <div>
              <Search aria-hidden="true" size={22} />
              <input id="hero-q" name="q" type="search" placeholder="Try “stress” or “yoga”" />
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </div>
          </form>
          <div className="button-row">
            <Link href="/services" className="btn btn-primary">
              Explore Services
            </Link>
            <Link href="/events" className="btn btn-glass">
              Find an Event
            </Link>
          </div>
        </div>

        {next && (
          <Link href={`/events/${next.slug}`} className="next-up">
            <span className="next-date" aria-hidden="true">
              <strong>{dayNumber(next.date)}</strong>
              {monthShort(next.date)}
            </span>
            <span>
              <span className="next-label">Next at the hub</span>
              <strong>{next.title}</strong>
              <span>
                <span className="sr-only">{longDate(next.date)}, </span>
                {clock(next.start)}, {next.spacesLeft > 0 ? `${next.spacesLeft} places left` : "fully booked"}
              </span>
            </span>
          </Link>
        )}
      </section>

      <ActivityMarquee />

      <section className="showcase" aria-labelledby="events-title">
        <div className="container stage">
          {/* Two photo cards that fan out from behind the list as you scroll. Decoration only. */}
          <div className="side-card side-left" aria-hidden="true">
            <Image src="/images/community-yoga.jpg" alt="" fill sizes="300px" />
            <span>Move a little</span>
          </div>
          <div className="side-card side-right" aria-hidden="true">
            <Image src="/images/coffee-morning.jpg" alt="" fill sizes="300px" />
            <span>Meet someone new</span>
          </div>

          <div className="stage-panel">
            <div className="section-head">
              <h2 id="events-title">Coming up at the hub</h2>
              <Link href="/events">See the full calendar</Link>
            </div>
            {upcoming.length ? (
              <ul className="event-list">
                {upcoming.slice(0, 3).map((e) => (
                  <EventItem key={e.slug} event={e} />
                ))}
              </ul>
            ) : (
              <p>New dates are coming soon.</p>
            )}
            <p className="demo-note">Events and availability are demonstration data.</p>
          </div>
        </div>
      </section>

      <section className="panel-wrap" aria-labelledby="services-title">
        <div className="panel">
          <div className="container">
            <div className="panel-head">
              <h2 id="services-title">
                <span>Support for every part of life.</span> <span className="soft">All in one place.</span>
              </h2>
              <div>
                <p>Local services you can join without a referral. Pick a starting point, or search for what’s on your mind.</p>
                <Link href="/services">See all services</Link>
              </div>
            </div>

            {groups.map((group) => (
              <div className="panel-row" key={group.title}>
                <div className="panel-row-title">
                  <h3>{group.title}</h3>
                  <p>{group.text}</p>
                </div>
                <ul>
                  {group.ids.map((id) => {
                    const c = categories.find((category) => category.id === id)!;
                    return (
                      <li key={id} className="panel-card">
                        <span className={`panel-icon panel-icon-${id}`}>
                          <CategoryIcon category={id} size={24} />
                        </span>
                        <ArrowUpRight className="panel-arrow" aria-hidden="true" size={20} />
                        <h4>
                          <Link href={`/services?category=${id}`} className="stretched">
                            {c.label}
                          </Link>
                        </h4>
                        <p>{c.short}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HowItWorks />

      <section className="take-part" aria-labelledby="part-title">
        <div className="take-part-photo">
          <Image src="/images/volunteers-planting.jpg" alt="Volunteers planting a garden bed together" fill sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
        <div className="take-part-copy">
          <h2 id="part-title">The hub is made by the people who use it</h2>
          <p>You don’t need special skills. A spare hour or a good idea is plenty.</p>
          <ul>
            <li>
              <h3>
                <Link href="/events">Come along</Link>
              </h3>
              <p>Pick any activity. Hosts look out for new faces.</p>
            </li>
            <li>
              <h3>
                <Link href="/contact?topic=Volunteering">Volunteer</Link>
              </h3>
              <p>Lead a walk, pour the tea or befriend a neighbour.</p>
            </li>
            <li>
              <h3>
                <Link href="/contact?topic=Share+an+idea+or+story">Suggest something</Link>
              </h3>
              <p>Tell us what your street is missing.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="news-title">
        <div className="container">
          <div className="section-head">
            <h2 id="news-title">News and stories</h2>
            <Link href="/news">Read all news</Link>
          </div>
          <Reveal className="home-news">
            <ArticleCard article={lead} featured />
            <div>
              {moreNews.slice(0, 2).map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-tight" id="newsletter" aria-labelledby="newsletter-title">
        <div className="container">
          <div className="newsletter">
            <div>
              <h2 id="newsletter-title">What’s on, in your inbox</h2>
              <p>A short email about new activities and local news. We’ll ask you to confirm before sending anything else.</p>
            </div>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
