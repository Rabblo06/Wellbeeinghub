import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { NewsList } from "@/components/NewsList";
import { PageHeader } from "@/components/PageHeader";
import { articles } from "@/content/articles";
import { mediumDate } from "@/lib/dates";

export const metadata: Metadata = { title: "News and stories" };

export default function NewsPage() {
  const [featured, ...rest] = articles;
  const announcements = articles.filter((a) => a.category === "Announcement");

  return (
    <>
      <PageHeader
        title="News and stories"
        intro="What’s happening around the hub. Stories marked as fictional examples are invented to show what taking part could be like."
      />
      <div className="container section-tight">
        <ArticleCard article={featured} featured heading="h2" />

        <section className="announcements" aria-labelledby="announcements-title">
          <h2 id="announcements-title">Community announcements</h2>
          <ul>
            {announcements.map((a) => (
              <li key={a.slug}>
                <time dateTime={a.date}>{mediumDate(a.date)}</time>
                <Link href={`/news/${a.slug}`}>{a.title}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="all-title">
          <h2 id="all-title">All articles</h2>
          <NewsList articles={rest} />
        </section>
      </div>
    </>
  );
}
