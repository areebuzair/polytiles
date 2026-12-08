import type { transformations } from "../utils/Geometry";

export interface Point {
    x: number;
    y: number;
}

export interface PolygonProperties {
    fillColor: string,
    strokeColor: string,
    lineWidth: number
}

export interface Polygon {
    points: Point[],
    properties: PolygonProperties
}

export class Layer {
    id: string;
    name: string;
    polygons: Polygon[];

    scaleX: number;
    scaleY: number;
    translateX: number;
    translateY: number;
    rotation: number;

    opacity: number;
    mixBlendMode: string;

    shape: string;

    static count: number = 0;
    constructor(
        shape = "square",
        {
            scaleX = 1,
            scaleY = 1,
            rotation = 0, // degrees
            translateX = 0,
            translateY = 0
        }: transformations
    ) {
        this.id = crypto.randomUUID();
        this.name = `Layer ${Layer.count}`;
        this.polygons = [];

        this.shape = shape;
        this.scaleX = scaleX;
        this.scaleY = scaleY;
        this.translateX = translateX;
        this.translateY = translateY;
        this.rotation = rotation;

        this.opacity = 1;
        this.mixBlendMode = "normal"

        Layer.count += 1;
    }
    addPolygon(polygon: Polygon) {
        this.polygons.push(polygon)
    }
}