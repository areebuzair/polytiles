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
    static count: number = 0;
    constructor() {
        this.id = crypto.randomUUID();
        this.name = `Layer ${Layer.count}`;
        this.polygons = [];
        Layer.count += 1;
    }
    addPolygon(polygon: Polygon) {
        this.polygons.push(polygon)
    }
}