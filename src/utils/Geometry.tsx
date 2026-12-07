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

const deg_to_rad = (deg: number) => {
  return deg * Math.PI / 180
}

export interface transformations {
  scaleX?: number,
  scaleY?: number,
  rotation?: number,
  translateX?: number,
  translateY?: number
}

export const transform = (
  p: Point,
  {
    scaleX = 1,
    scaleY = 1,
    rotation = 0, // degrees
    translateX = 0,
    translateY = 0
  }: transformations
): Point => {
  const scaledX = p.x * scaleX;
  const scaledY = p.y * scaleY;

  const cos = Math.cos(deg_to_rad(rotation));
  const sin = Math.sin(deg_to_rad(rotation));

  const rotatedX = scaledX * cos - scaledY * sin;
  const rotatedY = scaledX * sin + scaledY * cos;

  return {
    x: rotatedX + translateX,
    y: rotatedY + translateY,
  };
};

export const invert_transforms = (
  p: Point,
  {
    scaleX = 1,
    scaleY = 1,
    rotation = 0, // degrees
    translateX = 0,
    translateY = 0
  }: transformations
): Point => {
  // 1. Undo translation
  const dx = p.x - translateX;
  const dy = p.y - translateY;

  // 2. Undo rotation (rotate by -rotation: cos(-θ) = cos(θ), sin(-θ) = -sin(θ))
  const cos = Math.cos(deg_to_rad(rotation));
  const sin = Math.sin(deg_to_rad(rotation));

  const unrotatedX = dx * cos + dy * sin;
  const unrotatedY = -dx * sin + dy * cos;

  // 3. Undo scale
  return {
    x: unrotatedX / scaleX,
    y: unrotatedY / scaleY,
  };
};