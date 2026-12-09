import type { MapShape } from "./territoryMap";

export type TerritoryDirectRoute = { number: number; variant: 1 | 2 | null; slug: string; label: string };

export function parseTerritoryLink(search: string): TerritoryDirectRoute | null {
  const values = new URLSearchParams(search).getAll("territorio");
  if (values.length !== 1) return null;
  const match = /^(\d{1,2})(?:-([12]))?$/.exec(values[0]);
  if (!match) return null;
  const number = Number(match[1]);
  const variant = match[2] ? (Number(match[2]) as 1 | 2) : null;
  if (number < 1 || number > 82 || (variant && number !== 75)) return null;
  const padded = String(number).padStart(2, "0");
  return { number, variant, slug: padded + (variant ? "-" + variant : ""), label: padded + (variant ? " (" + variant + ")" : "") };
}

// In the current 75, the first card contains the three labeled parts and
// the second the single unlabeled part. Resolve by labels, not order.
// If this structure changes, fail closed rather than navigate incorrectly.
export function directShape(shape: MapShape, route: TerritoryDirectRoute): MapShape | null {
  if (shape.deleted_at) return null;
  if (!route.variant) return shape;
  const parts = shape.geometry.coordinates;
  const labels = shape.part_labels ?? [];
  if (parts.length !== 4 || labels.length !== 4 || labels.filter((label) => !!label?.trim()).length !== 3) return null;
  const indices = parts.map((_, i) => i).filter((i) => route.variant === 1 ? !!labels[i]?.trim() : !labels[i]?.trim());
  return { ...shape, geometry: { type: "MultiPolygon", coordinates: indices.map((i) => parts[i]) }, part_labels: indices.map((i) => labels[i]) };
}
