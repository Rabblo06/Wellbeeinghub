"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { HubEvent } from "@/content/events";
import { dayNumber, longDate, monthGrid, monthTitle, shiftMonth } from "@/lib/dates";

type Props = {
  month: string; // "YYYY-MM"
  firstMonth: string;
  lastMonth: string;
  events: HubEvent[];
  selected: string; // "YYYY-MM-DD" or ""
  today: string;
  onMonth: (month: string) => void;
  onSelect: (date: string) => void;
};

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/**
 * A month view. Only days with events are buttons, so keyboard users can Tab
 * straight between them without stepping through empty days.
 */
export function Calendar({ month, firstMonth, lastMonth, events, selected, today, onMonth, onSelect }: Props) {
  const cells = monthGrid(month);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  return (
    <div className="calendar">
      <div className="calendar-head">
        <button type="button" className="icon-button" onClick={() => onMonth(shiftMonth(month, -1))} disabled={month <= firstMonth}>
          <ChevronLeft aria-hidden="true" />
          <span className="sr-only">Previous month</span>
        </button>
        <h2 aria-live="polite">{monthTitle(month)}</h2>
        <button type="button" className="icon-button" onClick={() => onMonth(shiftMonth(month, 1))} disabled={month >= lastMonth}>
          <ChevronRight aria-hidden="true" />
          <span className="sr-only">Next month</span>
        </button>
      </div>
      <table>
        <caption className="sr-only">Events in {monthTitle(month)}. Choose a highlighted day to see what is on.</caption>
        <thead>
          <tr>
            {weekdays.map((d) => (
              <th key={d} scope="col">
                <abbr title={d}>{d.slice(0, 2)}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, i) => (
            <tr key={i}>
              {week.map((date, j) => {
                const count = date ? events.filter((e) => e.date === date).length : 0;
                return (
                  <td key={date || j} className={date === today ? "today" : undefined}>
                    {count > 0 ? (
                      <button
                        type="button"
                        className="day has-events"
                        aria-pressed={selected === date}
                        aria-label={`${longDate(date)}, ${count} ${count === 1 ? "event" : "events"}`}
                        onClick={() => onSelect(selected === date ? "" : date)}
                      >
                        {dayNumber(date)}
                        <span className="dot" aria-hidden="true" />
                      </button>
                    ) : (
                      date && <span className="day">{dayNumber(date)}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="calendar-key">
        <span className="dot" aria-hidden="true" /> Day with an event
      </p>
    </div>
  );
}
