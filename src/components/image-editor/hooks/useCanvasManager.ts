// src/components/image-editor/hooks/useCanvasManager.ts
import { useEffect, useRef, useCallback, type Dispatch, type SetStateAction } from "react";
import { Canvas, FabricImage } from "fabric";
import { reduxStore } from "../../../utils/redux-store.util";
import type { CanvasManager, ToolName } from "../types";

export function useCanvasManager(
  base64Image: string,
  setSelectedTool: Dispatch<SetStateAction<ToolName>>
): CanvasManager {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fabricCanvas = useRef<Canvas | null>(null);
  const disposedRef = useRef(false);
  // Store the original wrapper element before Fabric rewraps the canvas
  const wrapperRef = useRef<HTMLElement | null>(null);
  const onImageLoadedRef = useRef<(() => void) | null>(null);

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current) return;
    disposedRef.current = false;

    const wrapperDiv = canvasRef.current.parentElement!;
    wrapperRef.current = wrapperDiv;
    const containerWidth = wrapperDiv.clientWidth - 50;

    fabricCanvas.current = new Canvas(canvasRef.current, {
      selection: true,
      width: containerWidth,
    });

    loadImage(base64Image);

    return () => {
      disposedRef.current = true;
      // dispose() is async in v7 — fire-and-forget in React cleanup
      fabricCanvas.current?.dispose();
    };
  }, [base64Image]);

  const loadImage = useCallback((base64: string) => {
    if (!base64 || !fabricCanvas.current || disposedRef.current) return;

    const canvas = fabricCanvas.current;
    const parent = wrapperRef.current ?? canvasRef.current?.parentElement;
    const containerWidth = (parent?.clientWidth ?? 800) - 50;

    const imgElement = new Image();
    imgElement.crossOrigin = "anonymous";
    imgElement.src = base64;

    imgElement.onload = () => {
      if (disposedRef.current) return;

      const scaleX = containerWidth / imgElement.width;

      const fabricImg = new FabricImage(imgElement, {
        left: 0,
        top: 0,
        originX: "left",
        originY: "top",
        scaleX,
        scaleY: scaleX,
        selectable: false,
        evented: false,
        hasControls: false,
      });

      canvas.setDimensions({
        width: containerWidth,
        height: imgElement.height * scaleX,
      });

      canvas.add(fabricImg);
      canvas.renderAll();

      onImageLoadedRef.current?.();
    };

    imgElement.onerror = () => {
      console.error("[ImageEditor] Failed to load background image");
    };
  }, []);

  const exportImage = useCallback(() => {
    if (!fabricCanvas.current || disposedRef.current) return;
    const resultImage = fabricCanvas.current.toDataURL({
      format: "png",
      multiplier: 2,
    });
    reduxStore.dispatch({ type: "updateImage", payload: resultImage });
  }, []);

  // Called before any tool activates: remove old mouse handlers, lock objects
  const beforeToolActivate = useCallback(() => {
    const canvas = fabricCanvas.current;
    if (!canvas || disposedRef.current) return;

    canvas.off("mouse:down");
    canvas.off("mouse:move");
    canvas.off("mouse:up");

    canvas.forEachObject((obj: any) => {
      obj._origSelectable = obj.selectable;
      obj.selectable = false;
    });
    canvas.renderAll();
  }, []);

  // Called after a tool action completes: restore selectability, export image
  const afterToolAction = useCallback(
    (chooseSelect: boolean = true) => {
      const canvas = fabricCanvas.current;
      if (!canvas || disposedRef.current) return;

      canvas.off("mouse:down");
      canvas.off("mouse:move");
      canvas.off("mouse:up");

      canvas.selection = true;
      canvas.defaultCursor = "default";
      canvas.hoverCursor = "default";

      canvas.forEachObject((obj: any) => {
        if (obj._origSelectable !== undefined) {
          obj.selectable = obj._origSelectable;
          delete obj._origSelectable;
        }
      });
      canvas.renderAll();

      exportImage();

      if (chooseSelect) {
        setSelectedTool("Select");
      }
    },
    [exportImage, setSelectedTool]
  );

  const enableSelect = useCallback(() => {
    const canvas = fabricCanvas.current;
    if (!canvas || disposedRef.current) return;

    setSelectedTool("Select");
    canvas.forEachObject((obj: any) => {
      if (obj._origSelectable !== undefined) {
        obj.selectable = obj._origSelectable;
        delete obj._origSelectable;
      }
      if (obj.isBlurBox) {
        obj.selectable = true;
      }
    });
    canvas.selection = true;
    canvas.defaultCursor = "default";
    canvas.hoverCursor = "default";
    canvas.freeDrawingCursor = "crosshair";
  }, [setSelectedTool]);

  return {
    canvasRef,
    fabricCanvas,
    loadImage,
    exportImage,
    beforeToolActivate,
    afterToolAction,
    enableSelect,
    onImageLoadedRef,
  };
}
