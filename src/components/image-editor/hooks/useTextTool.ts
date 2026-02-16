// src/components/image-editor/hooks/useTextTool.ts
import { useCallback } from "react";
import { IText } from "fabric";
import type { Canvas, TPointerEventInfo } from "fabric";

export function useTextTool(
  fabricCanvas: React.MutableRefObject<Canvas | null>,
  beforeToolActivate: () => void,
  afterToolAction: () => void,
  saveSnapshot: () => void,
  exportImage: () => void
) {
  const activate = useCallback(
    (color: string) => {
      const canvas = fabricCanvas.current;
      if (!canvas) return;
      beforeToolActivate();

      canvas.on("mouse:down", (event: TPointerEventInfo) => {
        const pointer = event.scenePoint;

        const text = new IText("", {
          left: pointer.x,
          top: pointer.y,
          originX: "left",
          originY: "top",
          fill: color,
          fontSize: 22,
          fontWeight: "bold",
          editable: true,
        });

        canvas.add(text);
        canvas.setActiveObject(text);
        text.enterEditing();

        text.on("editing:exited", () => {
          if (!text.text || text.text.trim() === "") {
            canvas.remove(text);
          }
          exportImage();
          saveSnapshot();
        });

        afterToolAction();
      });
    },
    [fabricCanvas, beforeToolActivate, afterToolAction, saveSnapshot, exportImage]
  );

  return { activate };
}
