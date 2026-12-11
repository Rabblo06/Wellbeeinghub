"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { CategoryId } from "@/content/categories";

const activities: [CategoryId, string][] = [
  ["physical", "Community yoga"],
  ["mental", "Mindfulness"],
  ["social", "Coffee mornings"],
  ["physical", "Walking group"],
  ["healthy", "Cooking workshops"],
  ["family", "Family days"],
  ["social", "Befriending"],
  ["support", "Digital help"],
];

/**
 * A slowly scrolling strip of activities.
 * Anything that moves for more than five seconds needs a way to stop it
 * (WCAG 2.2.2), hence the pause button.
 */
export function ActivityMarquee() {
  const [paused, setPaused] = useState(false);

  // The list is printed twice so the loop has no visible gap.
  // Screen readers only hear the first copy.
  const list = (copy: boolean) => (
    <ul aria-hidden={copy || undefined}>
      {activities.map(([category, label]) => (
        <li key={label}>
          <CategoryIcon category={category} size={22} />
          {label}
        </li>
      ))}
    </ul>
  );

  return (
    <section className="strip" aria-labelledby="strip-title">
      <h2 id="strip-title">Something on every week</h2>
      <div className="marquee" data-paused={paused}>
        <div className="marquee-track">
          {list(false)}
          {list(true)}
        </div>
      </div>
      <button type="button" className="marquee-toggle" onClick={() => setPaused(!paused)}>
        {paused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}
        {paused ? "Play scrolling" : "Pause scrolling"}
      </button>
    </section>
  );
}
