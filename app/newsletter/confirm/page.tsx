import type { Metadata } from "next";
import { ConfirmSubscription } from "@/components/forms/ConfirmSubscription";

export const metadata: Metadata = { title: "Confirm your subscription", robots: { index: false } };

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <div className="container narrow section-tight">
      <h1 className="form-title">Confirm your subscription</h1>
      <ConfirmSubscription token={token ?? ""} />
    </div>
  );
}
