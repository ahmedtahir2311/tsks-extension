// src/components/image-editor/hooks/useLineTool.ts
import { useRef, useCallback } from "react";
import { Line, Triangle, Group } from "fabric";
import type { Canvas, FabricObject, TPointerEventInfo } from "fabric";

export function useLineTool(
  fabricCanvas: React.MutableRefObject<Canvas | null>,
  beforeToolActivate: () => void,
  afterToolAction: () => void,
  saveSnapshot: () => void
) {
  const isDrawing = useRef(false);
  const lineRef = useRef<Line | null>(null);
  const arrowHeadRef = useRef<Triangle | null>(null);

  const activateLine = useCallback(
    (color: string) => {
      const canvas = fabricCanvas.current;
      if (!canvas) return;
      beforeToolActivate();

      canvas.on("mouse:down", (event: TPointerEventInfo) => {
        isDrawing.current = true;
        const pointer = event.scenePoint;

        lineRef.current = new Line(
          [pointer.x, pointer.y, pointer.x, pointer.y],
          {
            stroke: color,
            strokeWidth: 2,
            originX: "left",
            originY: "top",
            selectable: false,
          }
        );
        canvas.add(lineRef.current);
      });

      canvas.on("mouse:move", (event: TPointerEventInfo) => {
        if (!isDrawing.current || !lineRef.current) return;
        const pointer = event.scenePoint;
        lineRef.current.set({ x2: pointer.x, y2: pointer.y });
        canvas.renderAll();
      });

      canvas.on("mouse:up", () => {
        isDrawing.current = false;
        canvas.defaultCursor = "default";
        if (lineRef.current) lineRef.current.set({ selectable: true });
        afterToolAction();
        saveSnapshot();
      });
    },
    [fabricCanvas, beforeToolActivate, afterToolAction, saveSnapshot]
  );

  const activateArrow = useCallback(
    (color: string) => {
      const canvas = fabricCanvas.current;
      if (!canvas) return;
      beforeToolActivate();

      canvas.on("mouse:down", (event: TPointerEventInfo) => {
        isDrawing.current = true;
        const pointer = event.scenePoint;

        lineRef.current = new Line(
          [pointer.x, pointer.y, pointer.x, pointer.y],
          {
            stroke: color,
            strokeWidth: 2,
            originX: "left",
            originY: "top",
            selectable: false,
            evented: false,
          }
        );

        arrowHeadRef.current = new Triangle({
          width: 14,
          height: 14,
          fill: color,
          originX: "center",
          originY: "center",
          selectable: false,
          evented: false,
        });

        canvas.add(lineRef.current, arrowHeadRef.current);
      });

      canvas.on("mouse:move", (event: TPointerEventInfo) => {
        if (!isDrawing.current || !lineRef.current) return;
        const pointer = event.scenePoint;

        lineRef.current.set({ x2: pointer.x, y2: pointer.y });

        const dx = pointer.x - (lineRef.current.x1 ?? 0);
        const dy = pointer.y - (lineRef.current.y1 ?? 0);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);

        arrowHeadRef.current?.set({
          left: pointer.x,
          top: pointer.y,
          angle: angle + 90,
        });

        canvas.renderAll();
      });

      canvas.on("mouse:up", () => {
        isDrawing.current = false;

        if (lineRef.current && arrowHeadRef.current) {
          const group = new Group(
            [lineRef.current, arrowHeadRef.current],
            {
              selectable: true,
            }
          );
          // Custom property to identify arrow groups
          (group as any).isArrow = true;

          canvas.add(group);
          canvas.remove(lineRef.current);
          canvas.remove(arrowHeadRef.current);
        }

        afterToolAction();
        saveSnapshot();

        lineRef.current = null;
        arrowHeadRef.current = null;

        canvas.renderAll();
      });
    },
    [fabricCanvas, beforeToolActivate, afterToolAction, saveSnapshot]
  );

  return { activateLine, activateArrow };
}
