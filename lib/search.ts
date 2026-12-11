/**
 * Service search. Every word typed must be found somewhere in the service.
 * Matches in the title count for more, so the best result comes first.
 */
import { categoryLabel, type CategoryId } from "../content/categories.ts";
import type { Service } from "../content/services.ts";

// Small words that would otherwise stop a sentence like "help with money" matching.
const IGNORED = new Set(["a", "an", "and", "the", "with", "for", "to", "of", "my", "i", "help", "me", "in", "need"]);

export function searchServices(list: Service[], query: string, category: CategoryId | "all"): Service[] {
  const inCategory = category === "all" ? list : list.filter((s) => s.category === category);

  const words = query
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9-]/g, ""))
    .filter((w) => w && !IGNORED.has(w));

  if (words.length === 0) return inCategory;

  return inCategory
    .map((service) => {
      const title = service.title.toLowerCase();
      const keywords = service.keywords.join(" ").toLowerCase();
      const rest = `${categoryLabel(service.category)} ${service.summary} ${service.audience} ${service.description}`.toLowerCase();
      let score = 0;
      for (const word of words) {
        // A word matches at the START of a word, so "eat" does not match "great".
        const pattern = new RegExp(`\\b${word}`);
        if (pattern.test(title)) score += 5;
        else if (pattern.test(keywords)) score += 3;
        else if (pattern.test(rest)) score += 1;
        else return { service, score: 0 };
      }
      return { service, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.service);
}
