import type { Metadata } from "next";
import { BookingConfirmation } from "@/components/forms/BookingConfirmation";

export const metadata: Metadata = { title: "Booking confirmed", robots: { index: false } };

export default async function ConfirmationPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  return (
    <div className="container narrow section-tight">
      <BookingConfirmation reference={ref ?? ""} />
    </div>
  );
}
