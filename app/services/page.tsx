import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ServiceDirectory } from "@/components/ServiceDirectory";
import { isCategoryId } from "@/content/categories";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q, category } = await searchParams;
  const initialQuery = typeof q === "string" ? q.slice(0, 100) : "";
  const initialCategory = isCategoryId(category) ? category : "all";

  return (
    <>
      <PageHeader title="Find the right support" intro="Search in your own words, or choose an area. Everything listed here is free." />
      {/* The key resets the filters when you follow a link to a different search. */}
      <ServiceDirectory key={`${initialQuery}|${initialCategory}`} initialQuery={initialQuery} initialCategory={initialCategory} />
    </>
  );
}
