"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { categories, categoryLabel, type CategoryId } from "@/content/categories";
import { services } from "@/content/services";
import { searchServices } from "@/lib/search";
import { CategoryIcon } from "./CategoryIcon";

const suggestions = ["loneliness", "stress", "money", "exercise", "children"];

export function ServiceDirectory({ initialQuery, initialCategory }: { initialQuery: string; initialCategory: CategoryId | "all" }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryId | "all">(initialCategory);
  const results = searchServices(services, query, category);

  // Keeps the address bar in step, so a filtered view can be bookmarked or shared.
  function update(nextQuery: string, nextCategory: CategoryId | "all") {
    setQuery(nextQuery);
    setCategory(nextCategory);
    const params = new URLSearchParams();
    if (nextQuery) params.set("q", nextQuery);
    if (nextCategory !== "all") params.set("category", nextCategory);
    const search = params.toString();
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
  }

  const filtered = query !== "" || category !== "all";

  return (
    <div className="container section-tight">
      <form className="search-bar" role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="service-search">Search services</label>
        <div className="search-input">
          <Search aria-hidden="true" size={22} />
          <input
            id="service-search"
            type="search"
            value={query}
            onChange={(e) => update(e.target.value, category)}
            placeholder="Try “lonely” or “money”"
            autoComplete="off"
          />
        </div>
      </form>
      <p className="suggestions">
        Popular searches:
        {suggestions.map((s) => (
          <button key={s} type="button" className="text-button" onClick={() => update(s, "all")}>
            {s}
          </button>
        ))}
      </p>

      <div className="chips" role="group" aria-label="Filter by category">
        <button type="button" className="chip" aria-pressed={category === "all"} onClick={() => update(query, "all")}>
          All services
        </button>
        {categories.map((c) => (
          <button key={c.id} type="button" className="chip" aria-pressed={category === c.id} onClick={() => update(query, c.id)}>
            <CategoryIcon category={c.id} size={18} />
            {c.label}
          </button>
        ))}
      </div>

      <div className="result-bar">
        <p className="result-count" role="status">
          {results.length} {results.length === 1 ? "service" : "services"} found
        </p>
        {filtered && (
          <button type="button" className="text-button" onClick={() => update("", "all")}>
            Reset filters
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="empty">
          <h2>No services match that search</h2>
          <p>Try a different word, or look through every service. If you are not sure what you need, we can help you work it out.</p>
          <div className="button-row">
            <button type="button" className="btn btn-primary" onClick={() => update("", "all")}>
              Show all services
            </button>
            <Link href="/contact" className="btn btn-secondary">
              Ask us for help
            </Link>
          </div>
        </div>
      ) : (
        <ul className="service-grid">
          {results.map((s) => (
            <li key={s.slug} className="service-card">
              <div className="service-image">
                <Image src={s.image} alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 400px" />
              </div>
              <div className="service-body">
                <p className="tag">
                  <CategoryIcon category={s.category} size={16} />
                  {categoryLabel(s.category)}
                </p>
                <h2>{s.title}</h2>
                <p>{s.summary}</p>
                <details className="accordion">
                  <summary>
                    Who it’s for and when
                    <ChevronDown aria-hidden="true" size={20} />
                  </summary>
                  <dl>
                    <dt>Who it’s for</dt>
                    <dd>{s.audience}</dd>
                    <dt>When</dt>
                    <dd>{s.when}</dd>
                    <dt>Cost</dt>
                    <dd>{s.cost}</dd>
                  </dl>
                </details>
                <Link href={`/services/${s.slug}`} className="btn btn-secondary">
                  View details<span className="sr-only"> for {s.title}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
