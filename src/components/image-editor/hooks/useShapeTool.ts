// src/components/image-editor/hooks/useShapeTool.ts
import { useRef, useCallback } from "react";
import { Rect, Circle } from "fabric";
import type { Canvas, FabricObject, TPointerEventInfo } from "fabric";

export function useShapeTool(
  fabricCanvas: React.MutableRefObject<Canvas | null>,
  beforeToolActivate: () => void,
  afterToolAction: () => void,
  saveSnapshot: () => void
) {
  const isDrawing = useRef(false);
  const shapeRef = useRef<FabricObject | null>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const activateRect = useCallback(
    (color: string) => {
      const canvas = fabricCanvas.current;
      if (!canvas) return;
      beforeToolActivate();

      canvas.on("mouse:down", (event: TPointerEventInfo) => {
        isDrawing.current = true;
        const pointer = event.scenePoint;
        canvas.defaultCursor = "crosshair";
        canvas.hoverCursor = "crosshair";
        originRef.current = { x: pointer.x, y: pointer.y };

        shapeRef.current = new Rect({
          left: pointer.x,
          top: pointer.y,
          originX: "left",
          originY: "top",
          fill: "transparent",
          stroke: color,
          strokeWidth: 2,
          width: 0,
          height: 0,
          selectable: false,
        });
        canvas.add(shapeRef.current);
      });

      canvas.on("mouse:move", (event: TPointerEventInfo) => {
        if (!isDrawing.current || !shapeRef.current) return;
        const pointer = event.scenePoint;

        const width = Math.abs(pointer.x - originRef.current.x);
        const height = Math.abs(pointer.y - originRef.current.y);

        shapeRef.current.set({
          left: Math.min(pointer.x, originRef.current.x),
          top: Math.min(pointer.y, originRef.current.y),
          width,
          height,
        });
        canvas.renderAll();
      });

      canvas.on("mouse:up", () => {
        isDrawing.current = false;
        canvas.defaultCursor = "default";
        if (shapeRef.current) {
          shapeRef.current.set({ selectable: true });
          shapeRef.current.setCoords();
        }
        afterToolAction();
        saveSnapshot();
      });
    },
    [fabricCanvas, beforeToolActivate, afterToolAction, saveSnapshot]
  );

  const activateCircle = useCallback(
    (color: string) => {
      const canvas = fabricCanvas.current;
      if (!canvas) return;
      beforeToolActivate();

      canvas.on("mouse:down", (event: TPointerEventInfo) => {
        isDrawing.current = true;
        const pointer = event.scenePoint;
        originRef.current = { x: pointer.x, y: pointer.y };

        shapeRef.current = new Circle({
          left: pointer.x,
          top: pointer.y,
          fill: "transparent",
          stroke: color,
          strokeWidth: 2,
          radius: 0,
          originX: "center",
          originY: "center",
          selectable: false,
        });
        canvas.add(shapeRef.current);
      });

      canvas.on("mouse:move", (event: TPointerEventInfo) => {
        if (!isDrawing.current || !shapeRef.current) return;
        const pointer = event.scenePoint;

        const radius = Math.sqrt(
          Math.pow(pointer.x - originRef.current.x, 2) +
            Math.pow(pointer.y - originRef.current.y, 2)
        );
        (shapeRef.current as Circle).set({ radius });
        canvas.renderAll();
      });

      canvas.on("mouse:up", () => {
        isDrawing.current = false;
        canvas.defaultCursor = "default";
        if (shapeRef.current) {
          shapeRef.current.set({ selectable: true });
        }
        afterToolAction();
        saveSnapshot();
      });
    },
    [fabricCanvas, beforeToolActivate, afterToolAction, saveSnapshot]
  );

  return { activateRect, activateCircle };
}
