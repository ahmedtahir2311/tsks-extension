// src/components/image-editor/hooks/useDrawTool.ts
import { useCallback } from "react";
import { PencilBrush } from "fabric";
import type { Canvas } from "fabric";

// Pencil cursor SVG with white halo
const getPencilCursor = (color = "#333") => {
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
  <g transform="translate(2,2)">
    <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.95">
      <path d="M3 21l3.5-.9L20.6 6a1.5 1.5 0 0 0 0-2.1l-.5-.5a1.5 1.5 0 0 0-2.1 0L3.9 17.5 3 21z"/>
      <path d="M14.5 5.5l3 3"/>
    </g>
    <g fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 21l3.5-.9L20.6 6a1.5 1.5 0 0 0 0-2.1l-.5-.5a1.5 1.5 0 0 0-2.1 0L3.9 17.5 3 21z"/>
      <path d="M14.5 5.5l3 3"/>
    </g>
    <circle cx="4" cy="20" r="2.6" fill="#fff" opacity="0.95"/>
    <circle cx="4" cy="20" r="1.5" fill="${color}"/>
  </g>
  <circle cx="2" cy="26" r="2" fill="rgba(0,0,0,0)"/>
</svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") 0 26, crosshair`;
};

export function useDrawTool(
  fabricCanvas: React.MutableRefObject<Canvas | null>,
  exportImage: () => void,
  saveSnapshot: () => void
) {
  const activate = useCallback(
    (color: string) => {
      const canvas = fabricCanvas.current;
      if (!canvas) return;

      canvas.off("path:created");

      const brush = new PencilBrush(canvas);
      brush.color = color;
      brush.width = 2;
      canvas.freeDrawingBrush = brush;
      canvas.isDrawingMode = true;

      try {
        canvas.freeDrawingCursor = getPencilCursor(color);
        canvas.hoverCursor = "none";
        canvas.defaultCursor = "none";
      } catch {
        canvas.freeDrawingCursor = "crosshair";
      }

      canvas.on("path:created", () => {
        exportImage();
        saveSnapshot();
        canvas.renderAll();
      });
    },
    [fabricCanvas, exportImage, saveSnapshot]
  );

  return { activate };
}
