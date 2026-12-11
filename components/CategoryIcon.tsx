import { Brain, Coffee, Footprints, HandHeart, Salad, Users } from "lucide-react";
import type { CategoryId } from "@/content/categories";

const icons = { mental: Brain, physical: Footprints, family: Users, social: Coffee, healthy: Salad, support: HandHeart };

export function CategoryIcon({ category, size = 22 }: { category: CategoryId; size?: number }) {
  const Icon = icons[category];
  return <Icon aria-hidden="true" size={size} strokeWidth={1.75} />;
}
