import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { articles, getArticle, relatedArticles } from "@/content/articles";
import { mediumDate } from "@/lib/dates";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticle((await params).slug);
  return article ? { title: article.title, description: article.summary } : {};
}

export default async function ArticlePage({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) notFound();

  return (
    <>
      <article>
        <header className="container narrow article-head">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link href="/news">News and stories</Link>
          </nav>
          <h1>{article.title}</h1>
          <p className="lead">{article.summary}</p>
          <p className="muted">
            {article.category}, <time dateTime={article.date}>{mediumDate(article.date)}</time>
          </p>
          {article.illustrative && (
            <p className="notice">This is a fictional example written for this prototype. It does not describe a real person.</p>
          )}
        </header>
        <div className="container article-photo">
          <div>
            <Image src={article.image} alt={article.imageAlt} fill priority sizes="(max-width: 1000px) 100vw, 1000px" />
          </div>
        </div>
        <div className="container narrow prose">
          {article.body.map((block, i) => (
            <section key={i}>
              {block.heading && <h2>{block.heading}</h2>}
              <p>{block.text}</p>
            </section>
          ))}
        </div>
      </article>

      <section className="section section-white" aria-labelledby="related-title">
        <div className="container">
          <h2 id="related-title">Related articles</h2>
          <div className="article-grid">
            {relatedArticles(article).map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
