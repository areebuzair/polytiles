import { useRef, useEffect } from "react";
import { Layer, type Point, type Polygon, type PolygonProperties } from "./types/Layer";
import { isPointInConvexPolygon, transform, type transformations } from "./utils/Geometry";

interface CanvasProps {
    layers: Layer[];
    CurrentSettings: PolygonProperties;
    activeLayerIndex: number | null;
}

export function Canvas({ layers, CurrentSettings, activeLayerIndex }: CanvasProps) {
    const GlobalSettings = {
        tileSize: 100,
    };

    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Keep latest props accessible inside long-lived event listeners
    const settingsRef = useRef<PolygonProperties>(CurrentSettings);
    const layersRef = useRef<Layer[]>(layers);
    const activeLayerIndexRef = useRef<number | null>(activeLayerIndex);

    useEffect(() => {
        settingsRef.current = CurrentSettings;
    }, [CurrentSettings]);

    useEffect(() => {
        layersRef.current = layers;
    }, [layers]);

    useEffect(() => {
        activeLayerIndexRef.current = activeLayerIndex;
    }, [activeLayerIndex]);

    useEffect(() => {
        const abortController = new AbortController();

        const CameraSettings = {
            zoom: 1,
            panX: 0,
            panY: 0,
            setPan(dx: number, dy: number) {
                this.panX += dx / this.zoom;
                this.panY += dy / this.zoom;
            },
            setZoom(scale: number) {
                this.zoom = scale;
            },
            reset() {
                this.panX = 0;
                this.panY = 0;
                this.zoom = 1;
            }
        }
        const MouseTracker = {
            mouseX: 0,
            mouseY: 0,
            update(x: number, y: number) {
                this.mouseX = x;
                this.mouseY = y;
            }
        }

        const cnv = canvasRef.current;
        if (!cnv) return;
        const ctx = cnv.getContext("2d");
        if (!ctx) return;

        const createPoint = (x: number, y: number): Point => ({ x, y });

        const createPolygon = (points: Point[]): Polygon => {
            const latestSettings = settingsRef.current;
            return {
                points,
                properties: { ...latestSettings },
            };
        };

        const renderLayers = (currentLayers: Layer[]) => {
            const width = window.innerWidth;
            const height = window.innerHeight;

            // Clear around centered origin (0, 0)
            ctx.clearRect(-width / 2, -height / 2, width, height);

            ctx.beginPath()
            ctx.strokeStyle = "#222222"
            ctx.moveTo(0, -height / 2)
            ctx.lineTo(0, height / 2)
            ctx.moveTo(-width / 2, 0)
            ctx.lineTo(width / 2, 0)
            ctx.stroke()

            ctx.save()
            ctx.scale(CameraSettings.zoom, CameraSettings.zoom)
            ctx.translate(CameraSettings.panX, CameraSettings.panY)

            for (let i = 0; i < currentLayers.length; i++) {
                const layer = currentLayers[i];
                for (let j = 0; j < layer.polygons.length; j++) {
                    const polygon = layer.polygons[j];
                    if (polygon.points.length === 0) continue;

                    ctx.fillStyle = polygon.properties.fillColor;
                    ctx.strokeStyle = polygon.properties.strokeColor;
                    ctx.lineWidth = polygon.properties.lineWidth;

                    ctx.beginPath();
                    ctx.moveTo(polygon.points[0].x, polygon.points[0].y);
                    for (let k = 1; k < polygon.points.length; k++) {
                        ctx.lineTo(polygon.points[k].x, polygon.points[k].y);
                    }
                    ctx.closePath();
                    ctx.fill();
                    if (polygon.properties.lineWidth) {
                        ctx.stroke();
                    }
                }
            }

            ctx.restore()

            ctx.fillStyle = "#222222"
            ctx.beginPath()
            ctx.font = "16px monospace";
            ctx.fillText(`x:${CameraSettings.panX.toFixed(2)} y:${CameraSettings.panY.toFixed(2)}`, -innerWidth / 2 + 16, -innerHeight / 2 + 16);
            ctx.fillText(`+${(CameraSettings.zoom * 100).toFixed(2)}%`, -innerWidth / 2 + 16, -innerHeight / 2 + 32);
        };

        const resizeHandler = () => {
            const dpr = window.devicePixelRatio || 1;
            const width = window.innerWidth;
            const height = window.innerHeight;

            cnv.width = Math.floor(width * dpr);
            cnv.height = Math.floor(height * dpr);
            cnv.style.width = `${width}px`;
            cnv.style.height = `${height}px`;

            // Reset transform before applying DPR scale + centered origin
            ctx.setTransform(dpr, 0, 0, dpr, (width * dpr) / 2, (height * dpr) / 2);
            renderLayers(layersRef.current);
        };

        resizeHandler();
        window.addEventListener("resize", resizeHandler, { signal: abortController.signal });

        const handleMouseEvent = (e: MouseEvent) => {
            if (e.buttons === 0) return;

            // Cannot draw or erase without a layer selected
            const layerIdx = activeLayerIndexRef.current;
            if (layerIdx == null) return;

            const currentLayers = layersRef.current;
            const targetLayer = currentLayers[layerIdx];
            if (!targetLayer) return;

            const x = (e.clientX - window.innerWidth / 2) / CameraSettings.zoom - CameraSettings.panX;
            const y = (e.clientY - window.innerHeight / 2) / CameraSettings.zoom - CameraSettings.panY;

            if (e.buttons === 1) {
                let indexOfPointUnderCursor = targetLayer.polygons.findIndex((polygon) => {
                    return isPointInConvexPolygon(createPoint(x, y), polygon);
                });
                if (indexOfPointUnderCursor == -1) {
                    let t_coords = transform({ x, y }, { ...targetLayer })
                    const snapX =
                        GlobalSettings.tileSize *
                        Math.round((t_coords.x - GlobalSettings.tileSize / 2) / GlobalSettings.tileSize);
                    const snapY =
                        GlobalSettings.tileSize *
                        Math.round((t_coords.y - GlobalSettings.tileSize / 2) / GlobalSettings.tileSize);
                    const inverseTransforms: transformations = { 
                        rotation: -targetLayer.rotation,  
                        scaleX: 1 / targetLayer.scaleX,
                        scaleY: 1 / targetLayer.scaleY,
                        translateX: -targetLayer.translateX,
                        translateY: -targetLayer.translateY
                    }
                    const points: Point[] = [
                        transform(createPoint(snapX, snapY), inverseTransforms),
                        transform(createPoint(snapX + GlobalSettings.tileSize, snapY), inverseTransforms),
                        transform(createPoint(snapX + GlobalSettings.tileSize, snapY + GlobalSettings.tileSize), inverseTransforms),
                        transform(createPoint(snapX, snapY + GlobalSettings.tileSize), inverseTransforms),
                    ];
                    targetLayer.addPolygon(createPolygon(points));
                }
                else {
                    const latestSettings = settingsRef.current;
                    targetLayer.polygons[indexOfPointUnderCursor].properties = { ...latestSettings }
                }
            }
            else if (e.buttons === 2) {
                targetLayer.polygons = targetLayer.polygons.filter((polygon) => {
                    return !isPointInConvexPolygon(createPoint(x, y), polygon);
                });
                console.log(createPoint(x, y))
            }

            renderLayers(currentLayers);
        };

        cnv.addEventListener("mousemove", handleMouseEvent, { signal: abortController.signal });
        cnv.addEventListener("mousedown", handleMouseEvent, { signal: abortController.signal });

        // Pan events
        cnv.addEventListener("mousedown", (e: MouseEvent) => {
            if (e.buttons !== 4) return;
            MouseTracker.update(e.clientX, e.clientY);
        },
            { signal: abortController.signal });
        cnv.addEventListener("mousemove", (e: MouseEvent) => {
            if (e.buttons !== 4) return;
            CameraSettings.setPan(
                e.clientX - MouseTracker.mouseX,
                e.clientY - MouseTracker.mouseY,
            )
            MouseTracker.update(e.clientX, e.clientY);
        },
            { signal: abortController.signal });

        // Zoom events
        cnv.addEventListener("wheel", (e: WheelEvent) => {
            e.preventDefault();
            let scale = CameraSettings.zoom;
            scale += e.deltaY / - 2000;
            // Restrict scale
            scale = Math.min(Math.max(0.125, scale), 4);
            CameraSettings.setZoom(scale);
            renderLayers(layers)
        },
            { signal: abortController.signal });



        cnv.addEventListener(
            "contextmenu",
            (e) => {
                e.preventDefault();
            },
            { signal: abortController.signal }
        );

        return () => {
            abortController.abort();
        };
    }, []);

    return <canvas ref={canvasRef} />;
}