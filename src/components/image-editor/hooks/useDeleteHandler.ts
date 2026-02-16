// src/components/image-editor/hooks/useDeleteHandler.ts
import { useEffect, useCallback } from "react";
import type { Canvas } from "fabric";

export function useDeleteHandler(
  fabricCanvas: React.MutableRefObject<Canvas | null>,
  removeBlurBox: (box?: any) => void,
  exportImage: () => void,
  saveSnapshot: () => void
) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key !== "Delete" && event.key !== "Backspace") return;

      const canvas = fabricCanvas.current;
      if (!canvas) return;

      const activeObject = canvas.getActiveObject() as any;
      if (!activeObject) return;
      if (activeObject.isEditing) return;

      if (activeObject.isBlurBox) {
        removeBlurBox(activeObject);
      } else {
        canvas.remove(activeObject);
        canvas.renderAll();
      }

      exportImage();
      saveSnapshot();
      event.preventDefault();
    },
    [fabricCanvas, removeBlurBox, exportImage, saveSnapshot]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);
}
