// Locara Atlas — Dataset Taxonomy (PRD §9)
// Maps raw task descriptions -> normalized machine tags + display labels.

export interface TaxonomyEntry {
  tag: string; // normalized machine tag
  label: string; // display label
}

// Order matters only for documentation; lookup is case-insensitive.
export const TAXONOMY: Record<string, TaxonomyEntry> = {
  "wash dishes": { tag: "dishwashing", label: "Dishwashing" },
  "washing dishes": { tag: "dishwashing", label: "Dishwashing" },
  dishwashing: { tag: "dishwashing", label: "Dishwashing" },
  "cleaning kitchen": { tag: "kitchen_cleaning", label: "Kitchen Cleaning" },
  "kitchen cleaning": { tag: "kitchen_cleaning", label: "Kitchen Cleaning" },
  "kitchen clean": { tag: "kitchen_cleaning", label: "Kitchen Cleaning" },
  "cooking meal": { tag: "meal_preparation", label: "Meal Preparation" },
  cooking: { tag: "meal_preparation", label: "Meal Preparation" },
  "cutting vegetables": { tag: "vegetable_cutting", label: "Vegetable Cutting" },
  "cutting veg": { tag: "vegetable_cutting", label: "Vegetable Cutting" },
  "washing cloths": { tag: "laundry", label: "Laundry" },
  "washing clothes": { tag: "laundry", label: "Laundry" },
  laundry: { tag: "laundry", label: "Laundry" },
  "hanging clothes": { tag: "clothes_hanging", label: "Clothes Hanging" },
  "making tea": { tag: "tea_preparation", label: "Tea Preparation" },
  mopping: { tag: "floor_cleaning", label: "Floor Cleaning / Mopping" },
  "arranging the utensils": { tag: "utensil_organization", label: "Utensil Organization" },
  "arranging utensils": { tag: "utensil_organization", label: "Utensil Organization" },
  "utensil org": { tag: "utensil_organization", label: "Utensil Organization" },
  "arranging the bed cover": { tag: "bed_making", label: "Bed Making" },
  "bed making": { tag: "bed_making", label: "Bed Making" },
};

/** Normalize a single raw task string to its machine tag (or a slug fallback). */
export function normalizeTask(raw: string): string {
  const key = raw.trim().toLowerCase();
  return TAXONOMY[key]?.tag ?? key.replace(/\s+/g, "_");
}

/** Normalize an array of raw task strings to a de-duplicated machine-tag array. */
export function normalizeTasks(raw: string[]): string[] {
  return Array.from(new Set(raw.map(normalizeTask)));
}

/** Human display label for a normalized tag. */
export function tagLabel(tag: string): string {
  const found = Object.values(TAXONOMY).find((e) => e.tag === tag);
  if (found) return found.label;
  return tag
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** All distinct normalized tags known to the taxonomy. */
export const ALL_TAGS: TaxonomyEntry[] = Array.from(
  new Map(Object.values(TAXONOMY).map((e) => [e.tag, e])).values()
);
