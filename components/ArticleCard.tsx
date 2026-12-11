import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/content/articles";
import { mediumDate } from "@/lib/dates";

export function ArticleCard({ article, featured = false, heading = "h3" }: { article: Article; featured?: boolean; heading?: "h2" | "h3" }) {
  const Heading = heading;
  return (
    <article className={`article-card ${featured ? "featured" : ""}`}>
      <div className="article-image">
        <Image
          src={article.image}
          alt=""
          fill
          sizes={featured ? "(max-width: 800px) 100vw, 700px" : "(max-width: 800px) 100vw, 400px"}
        />
      </div>
      <div>
        <p className="tag">
          {article.category}
          {article.illustrative && <span className="badge">Fictional example</span>}
        </p>
        <Heading>
          {/* The link stretches over the whole card, so the card is one big target. */}
          <Link href={`/news/${article.slug}`} className="stretched">
            {article.title}
          </Link>
        </Heading>
        <p>{article.summary}</p>
        <p className="muted">
          <time dateTime={article.date}>{mediumDate(article.date)}</time>
        </p>
      </div>
    </article>
  );
}
