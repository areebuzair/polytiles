import React from "react";
import { layersToSvgString } from "./utils/SVGConversion";
import type { Layer } from "./types/Layer";

interface ExportSvgButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    layers: Layer[];
    filename?: string;
    svgOptions?: {
        width?: number;
        height?: number;
        viewBox?: string;
    };
}

export const ExportSvgButton: React.FC<ExportSvgButtonProps> = ({
    layers,
    filename = "layers.svg",
    svgOptions,
    onClick,
    disabled,
    children = "Export SVG",
    ...buttonProps
}) => {
    const handleExport = (e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (e.defaultPrevented) return;

        const svgContent = layersToSvgString(layers, svgOptions);
        const blob = new Blob([svgContent], {
            type: "image/svg+xml;charset=utf-8",
        });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = filename.endsWith(".svg") ? filename : `${filename}.svg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <button
            type="button"
            onClick={handleExport}
            disabled={disabled || layers.length === 0}
            {...buttonProps}
        >
            {children}
        </button>
    );
};