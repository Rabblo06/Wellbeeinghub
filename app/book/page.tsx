import type { Metadata } from "next";
import { BookingWizard } from "@/components/forms/BookingWizard";
import { upcomingEvents } from "@/content/events";
import { todayInUk } from "@/lib/dates";

export const metadata: Metadata = { title: "Book an event" };

export default async function BookPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event } = await searchParams;
  return (
    <div className="container narrow section-tight">
      <h1 className="form-title">Book your place</h1>
      <BookingWizard key={event ?? ""} events={upcomingEvents(todayInUk())} preselected={event ?? ""} />
    </div>
  );
}
