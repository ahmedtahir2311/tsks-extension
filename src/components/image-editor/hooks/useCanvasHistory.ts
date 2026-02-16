// src/components/image-editor/hooks/useCanvasHistory.ts
import { useRef, useState, useCallback } from "react";
import type { Canvas } from "fabric";
import { CUSTOM_PROPERTIES } from "../types";
import type { CanvasHistory } from "../types";

const MAX_HISTORY = 30;

export function useCanvasHistory(
  fabricCanvas: React.MutableRefObject<Canvas | null>,
  enableSelect: () => void,
  exportImage: () => void,
  reapplyBlurRef?: React.MutableRefObject<(() => void) | null>
): CanvasHistory {
  const undoStack = useRef<string[]>([]);
  const redoStack = useRef<string[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const isRestoring = useRef(false);

  const saveSnapshot = useCallback(() => {
    const canvas = fabricCanvas.current;
    if (!canvas || isRestoring.current) return;

    const json = JSON.stringify(canvas.toObject([...CUSTOM_PROPERTIES]));
    undoStack.current.push(json);

    // Cap the stack size
    if (undoStack.current.length > MAX_HISTORY) {
      undoStack.current.shift();
    }

    // New action clears the redo stack
    redoStack.current = [];
    setCanUndo(undoStack.current.length > 1);
    setCanRedo(false);
  }, [fabricCanvas]);

  const undo = useCallback(async () => {
    const canvas = fabricCanvas.current;
    if (!canvas || undoStack.current.length <= 1) return;

    isRestoring.current = true;
    try {
      // Move current state to redo stack
      const current = undoStack.current.pop()!;
      redoStack.current.push(current);

      // Restore previous state
      const previous = undoStack.current[undoStack.current.length - 1];
      await canvas.loadFromJSON(previous);

      // Remove stale pixelation overlays (refs are lost after loadFromJSON)
      const staleOverlays = canvas.getObjects().filter((obj: any) => obj.isPixelationOverlay);
      staleOverlays.forEach((obj) => canvas.remove(obj));

      canvas.renderAll();

      // Reapply blur effects for blur boxes that survived the restore
      reapplyBlurRef?.current?.();

      enableSelect();
      exportImage();
    } catch (err) {
      console.error("[ImageEditor] Undo failed:", err);
    } finally {
      isRestoring.current = false;
      setCanUndo(undoStack.current.length > 1);
      setCanRedo(redoStack.current.length > 0);
    }
  }, [fabricCanvas, enableSelect, exportImage, reapplyBlurRef]);

  const redo = useCallback(async () => {
    const canvas = fabricCanvas.current;
    if (!canvas || redoStack.current.length === 0) return;

    isRestoring.current = true;
    try {
      // Pop from redo, push to undo
      const next = redoStack.current.pop()!;
      undoStack.current.push(next);

      // Restore that state
      await canvas.loadFromJSON(next);

      // Remove stale pixelation overlays (refs are lost after loadFromJSON)
      const staleOverlays = canvas.getObjects().filter((obj: any) => obj.isPixelationOverlay);
      staleOverlays.forEach((obj) => canvas.remove(obj));

      canvas.renderAll();

      // Reapply blur effects for blur boxes that survived the restore
      reapplyBlurRef?.current?.();

      enableSelect();
      exportImage();
    } catch (err) {
      console.error("[ImageEditor] Redo failed:", err);
    } finally {
      isRestoring.current = false;
      setCanUndo(undoStack.current.length > 1);
      setCanRedo(redoStack.current.length > 0);
    }
  }, [fabricCanvas, enableSelect, exportImage, reapplyBlurRef]);

  return { saveSnapshot, undo, redo, canUndo, canRedo };
}
