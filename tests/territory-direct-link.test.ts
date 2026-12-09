import { describe, expect, it } from "vitest";
import { parseTerritoryLink, directShape } from "../src/lib/territoryDirectLink";
import type { MapShape, MapPoint } from "../src/lib/territoryMap";
describe("territory direct links", () => {
  it("accepts 82 territories and distinct 75 cards", () => {
    for (let n = 1; n <= 82; n++) expect(parseTerritoryLink("?territorio=" + n)?.number).toBe(n);
    expect(parseTerritoryLink("?territorio=75-1")?.label).toBe("75 (1)");
    expect(parseTerritoryLink("?territorio=75-2")?.label).toBe("75 (2)");
  });
  it("rejects invalid and duplicate parameters", () => {
    for (const value of ["0", "83", "01-1", "75-3", "https://example.com", "1.5", "01&territorio=02"]) expect(parseTerritoryLink("?territorio=" + value)).toBeNull();
  });
  it("separates 75 by labels even after reordering; fails closed on changed structure", () => {
    const ring: MapPoint[] = [[0,0],[1,0],[1,1],[0,0]];
    const shape = { geometry: {type:"MultiPolygon", coordinates:[[ring],[ring],[ring],[ring]]}, part_labels:["A",null,"B","C"], deleted_at:null } as MapShape;
    const one = parseTerritoryLink("?territorio=75-1")!, two = parseTerritoryLink("?territorio=75-2")!;
    expect(directShape(shape,one)?.part_labels).toEqual(["A","B","C"]);
    expect(directShape(shape,two)?.part_labels).toEqual([null]);
    expect(directShape({...shape,part_labels:["A","D","B","C"]},two)).toBeNull();
    expect(directShape({...shape,deleted_at:"2026-01-01"},one)).toBeNull();
  });
});
