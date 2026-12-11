"use client";

import { useState } from "react";
import { articleCategories, type Article } from "@/content/articles";
import { ArticleCard } from "./ArticleCard";

export function NewsList({ articles }: { articles: Article[] }) {
  const [category, setCategory] = useState<string>("All");
  const shown = category === "All" ? articles : articles.filter((a) => a.category === category);

  return (
    <>
      <div className="chips" role="group" aria-label="Filter articles">
        {["All", ...articleCategories].map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>
      <p className="result-count" aria-live="polite">
        {shown.length} {shown.length === 1 ? "article" : "articles"}
      </p>
      <div className="article-grid">
        {shown.map((a) => (
          <ArticleCard key={a.slug} article={a} />
        ))}
      </div>
    </>
  );
}
