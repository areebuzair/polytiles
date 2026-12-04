import type { Point, Polygon } from "../types/Layer";

export function isPointInConvexPolygon(point: Point, polygon: Polygon) {
  const n = polygon.points.length;
  if (n < 3) return false;

  let hasPositive = false;
  let hasNegative = false;

  for (let i = 0; i < n; i++) {
    const a = polygon.points[i];
    const b = polygon.points[(i + 1) % n];

    // 2D cross product of edge vector (a -> b) and point vector (a -> point)
    const crossProduct =
      (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);

    if (crossProduct > 0) hasPositive = true;
    if (crossProduct < 0) hasNegative = true;

    // If the point switches sides relative to different edges, it is outside
    if (hasPositive && hasNegative) {
      return false;
    }
  }

  return true;
}