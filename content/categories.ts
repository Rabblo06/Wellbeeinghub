/** The six areas of support. Services and events both use these ids. */
export const categories = [
  { id: "mental", label: "Mental wellbeing", short: "Time to talk, slow down and feel steadier." },
  { id: "physical", label: "Physical activity", short: "Gentle ways to move, at your own pace." },
  { id: "family", label: "Family support", short: "Help and company for parents, carers and children." },
  { id: "social", label: "Social connection", short: "Meet people over a cup of something warm." },
  { id: "healthy", label: "Healthy living", short: "Cooking and everyday habits, without the lectures." },
  { id: "support", label: "Community support", short: "Practical help with forms, money and getting online." },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export function categoryLabel(id: CategoryId): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}

export function isCategoryId(value: unknown): value is CategoryId {
  return categories.some((c) => c.id === value);
}
