import type { Metadata } from "next";
import { EventExplorer } from "@/components/EventExplorer";
import { PageHeader } from "@/components/PageHeader";
import { isCategoryId } from "@/content/categories";
import { upcomingEvents } from "@/content/events";
import { todayInUk } from "@/lib/dates";

export const metadata: Metadata = { title: "Events and workshops" };

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ view?: string; category?: string }> }) {
  const { view, category } = await searchParams;
  const today = todayInUk();

  return (
    <>
      <PageHeader
        title="Events and workshops"
        intro="See what’s coming up as a list, or pick a day on the calendar. Booking is free and takes about a minute."
      />
      <EventExplorer
        events={upcomingEvents(today)}
        today={today}
        initialView={view === "calendar" ? "calendar" : "list"}
        initialCategory={isCategoryId(category) ? category : "all"}
      />
    </>
  );
}
