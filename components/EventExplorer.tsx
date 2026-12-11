"use client";

import { useState } from "react";
import { CalendarDays, List } from "lucide-react";
import { categories, isCategoryId, type CategoryId } from "@/content/categories";
import type { HubEvent } from "@/content/events";
import { longDate, monthTitle } from "@/lib/dates";
import { Calendar } from "./Calendar";
import { EventItem } from "./EventItem";

type Props = { events: HubEvent[]; today: string; initialView: "list" | "calendar"; initialCategory: CategoryId | "all" };

export function EventExplorer({ events, today, initialView, initialCategory }: Props) {
  const firstMonth = (events[0]?.date ?? today).slice(0, 7);
  const lastMonth = (events.at(-1)?.date ?? today).slice(0, 7);

  const [view, setView] = useState(initialView);
  const [category, setCategory] = useState<CategoryId | "all">(initialCategory);
  const [date, setDate] = useState("");
  const [month, setMonth] = useState(firstMonth);

  // Filtering: first by category, then by the chosen day or the month on screen.
  const inCategory = category === "all" ? events : events.filter((e) => e.category === category);
  let shown = inCategory;
  if (view === "calendar") {
    shown = date ? inCategory.filter((e) => e.date === date) : inCategory.filter((e) => e.date.startsWith(month));
  }

  const period = view === "calendar" ? (date ? ` on ${longDate(date)}` : ` in ${monthTitle(month)}`) : "";

  function reset() {
    setCategory("all");
    setDate("");
  }

  return (
    <div className="container section-tight">
      <div className="event-toolbar">
        <div className="chips" role="group" aria-label="Filter by category">
          <button type="button" className="chip" aria-pressed={category === "all"} onClick={() => setCategory("all")}>
            All events
          </button>
          {categories
            .filter((c) => isCategoryId(c.id) && events.some((e) => e.category === c.id))
            .map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
                {c.label}
              </button>
            ))}
        </div>
        <div className="view-switch" role="group" aria-label="Choose a view">
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
            <List aria-hidden="true" size={18} /> List
          </button>
          <button type="button" aria-pressed={view === "calendar"} onClick={() => setView("calendar")}>
            <CalendarDays aria-hidden="true" size={18} /> Calendar
          </button>
        </div>
      </div>

      <div className={view === "calendar" ? "calendar-layout" : undefined}>
        {view === "calendar" && (
          <Calendar
            month={month}
            firstMonth={firstMonth}
            lastMonth={lastMonth}
            events={inCategory}
            selected={date}
            today={today}
            onMonth={(m) => {
              setMonth(m);
              setDate("");
            }}
            onSelect={setDate}
          />
        )}
        <div>
          {/* Gives screen reader users a heading between the page title and each event. */}
          <h2 className="sr-only">Event list</h2>
          <div className="result-bar">
            <p className="result-count" role="status">
              {shown.length} {shown.length === 1 ? "event" : "events"}
              {period}
            </p>
            {date && view === "calendar" && (
              <button type="button" className="text-button" onClick={() => setDate("")}>
                Show whole month
              </button>
            )}
            {category !== "all" && (
              <button type="button" className="text-button" onClick={reset}>
                Reset filters
              </button>
            )}
          </div>
          {shown.length === 0 ? (
            <div className="empty">
              <h2>No events to show</h2>
              <p>Nothing matches these filters. Try another category or month.</p>
              <button type="button" className="btn btn-primary" onClick={reset}>
                Show all events
              </button>
            </div>
          ) : (
            <ul className="event-list">
              {shown.map((e) => (
                <EventItem key={e.slug} event={e} />
              ))}
            </ul>
          )}
        </div>
      </div>
      <p className="demo-note">Events and availability are demonstration data.</p>
    </div>
  );
}
