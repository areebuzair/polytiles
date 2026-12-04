import type { Point, Layer } from "../types/Layer";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function pointsToSvgAttr(points: Point[]): string {
  return points
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
    .map((p) => `${p.x},${p.y}`)
    .join(" ");
}

function computeViewBox(layers: Layer[]): string {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const layer of layers) {
    for (const poly of layer.polygons) {
      for (const pt of poly.points) {
        if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue;
        if (pt.x < minX) minX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y > maxY) maxY = pt.y;
      }
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return "0 0 800 600";
  }

  const width = Math.max(1, maxX - minX);
  const height = Math.max(1, maxY - minY);
  return `${minX} ${minY} ${width} ${height}`;
}

export function layersToSvgString(
  layers: Layer[],
  options?: { width?: number; height?: number; viewBox?: string }
): string {
  const viewBox = options?.viewBox ?? computeViewBox(layers);
  const widthAttr = options?.width ? ` width="${options.width}"` : "";
  const heightAttr = options?.height ? ` height="${options.height}"` : "";

  const layerGroups = layers
    .map((layer) => {
      const polygonElements = layer.polygons
        .map((poly) => {
          const pts = pointsToSvgAttr(poly.points);
          if (!pts) return "";
          const { fillColor, strokeColor, lineWidth } = poly.properties;
          return `    <polygon points="${pts}" fill="${escapeXml(fillColor || "none")}" stroke="${escapeXml(strokeColor || "none")}" stroke-width="${lineWidth}" />`;
        })
        .filter(Boolean)
        .join("\n");

      return `  <g id="${escapeXml(layer.id)}" data-name="${escapeXml(layer.name)}">\n${polygonElements}\n  </g>`;
    })
    .join("\n");

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg"${widthAttr}${heightAttr} viewBox="${viewBox}">`,
    layerGroups,
    `</svg>`,
  ].join("\n");
}