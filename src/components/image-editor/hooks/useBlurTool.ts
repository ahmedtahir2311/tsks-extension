// src/components/image-editor/hooks/useBlurTool.ts
import { useRef, useCallback, useEffect } from "react";
import { Rect, FabricImage } from "fabric";
import type { Canvas, FabricObject, TPointerEventInfo } from "fabric";

export function useBlurTool(
  fabricCanvas: React.MutableRefObject<Canvas | null>,
  beforeToolActivate: () => void,
  afterToolAction: () => void,
  exportImage: () => void,
  saveSnapshot: () => void
) {
  const isDrawing = useRef(false);
  const blurBoxRef = useRef<any>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const bgDataUrlCacheRef = useRef<string | null>(null);

  // Find the background image (first non-custom image object)
  const getBackgroundImage = useCallback(() => {
    const canvas = fabricCanvas.current;
    if (!canvas) return null;
    return canvas
      .getObjects()
      .find(
        (obj: any) =>
          obj.type === "image" &&
          !obj.isBlurBox &&
          !obj.isArrow &&
          !obj.isPixelationOverlay
      );
  }, [fabricCanvas]);

  // Apply blur overlay for a specific blur box
  const applyBlurEffectForBox = useCallback(
    (blurBox: any) => {
      const canvas = fabricCanvas.current;
      const backgroundImg = getBackgroundImage();
      if (!canvas || !backgroundImg || !blurBox) return;

      const tempCanvas = document.createElement("canvas");
      const tempCtx = tempCanvas.getContext("2d")!;
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;

      const img = new Image();
      img.onload = () => {
        tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);

        const bounds = blurBox.getBoundingRect();

        tempCtx.save();
        tempCtx.beginPath();
        tempCtx.rect(
          bounds.left,
          bounds.top,
          bounds.width,
          bounds.height
        );
        tempCtx.clip();
        tempCtx.filter = "blur(20px)";
        tempCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
        tempCtx.restore();

        const blurredDataURL = tempCanvas.toDataURL("image/png");

        const blurredImg = new Image();
        blurredImg.onload = () => {
          // Remove previous overlay for this box
          if (blurBox.pixelationOverlay) {
            canvas.remove(blurBox.pixelationOverlay);
          }

          const fabricBlurOverlay = new FabricImage(blurredImg, {
            left: 0,
            top: 0,
            originX: "left",
            originY: "top",
            selectable: false,
            evented: false,
            hasControls: false,
          });
          (fabricBlurOverlay as any).isPixelationOverlay = true;

          blurBox.pixelationOverlay = fabricBlurOverlay;

          canvas.add(fabricBlurOverlay);
          canvas.sendObjectToBack(backgroundImg as FabricObject);
          canvas.bringObjectToFront(blurBox);
          canvas.renderAll();

          exportImage();
        };
        blurredImg.src = blurredDataURL;
      };

      if (!bgDataUrlCacheRef.current) {
        bgDataUrlCacheRef.current = (backgroundImg as FabricObject).toDataURL({
          format: "png",
          multiplier: 1,
        });
      }
      img.src = bgDataUrlCacheRef.current;
    },
    [fabricCanvas, getBackgroundImage, exportImage]
  );

  // Apply blur to active box, specific box, or all boxes
  const applyBlurEffect = useCallback(() => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;

    const active = canvas.getActiveObject() as any;
    if (active?.isBlurBox) {
      applyBlurEffectForBox(active);
      return;
    }
    if (blurBoxRef.current) {
      applyBlurEffectForBox(blurBoxRef.current);
      return;
    }
    canvas.getObjects().forEach((obj: any) => {
      if (obj.isBlurBox) applyBlurEffectForBox(obj);
    });
  }, [fabricCanvas, applyBlurEffectForBox]);

  const removeBlurBox = useCallback(
    (boxToRemove: any = null) => {
      const canvas = fabricCanvas.current;
      const targetBox = boxToRemove || blurBoxRef.current;
      if (!canvas || !targetBox) return;

      if (targetBox.pixelationOverlay) {
        canvas.remove(targetBox.pixelationOverlay);
        targetBox.pixelationOverlay = null;
      }
      canvas.remove(targetBox);
      if (!boxToRemove) blurBoxRef.current = null;
      canvas.renderAll();
      exportImage();
    },
    [fabricCanvas, exportImage]
  );

  const activate = useCallback(() => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    beforeToolActivate();

    canvas.on("mouse:down", (event: TPointerEventInfo) => {
      isDrawing.current = true;
      const pointer = event.scenePoint;
      originRef.current = { x: pointer.x, y: pointer.y };

      blurBoxRef.current = new Rect({
        left: pointer.x,
        top: pointer.y,
        originX: "left",
        originY: "top",
        fill: "transparent",
        stroke: "#ff6b6b",
        strokeWidth: 2,
        strokeDashArray: [5, 5],
        width: 0,
        height: 0,
        selectable: true,
        hasControls: false,
        hasBorders: false,
      });
      (blurBoxRef.current as any).isBlurBox = true;

      canvas.add(blurBoxRef.current);
      canvas.setActiveObject(blurBoxRef.current);
    });

    canvas.on("mouse:move", (event: TPointerEventInfo) => {
      if (!isDrawing.current || !blurBoxRef.current) return;
      const pointer = event.scenePoint;
      const blurBox = blurBoxRef.current;

      const width = Math.abs(pointer.x - originRef.current.x);
      const height = Math.abs(pointer.y - originRef.current.y);

      blurBox.set({
        left: Math.min(pointer.x, originRef.current.x),
        top: Math.min(pointer.y, originRef.current.y),
        width,
        height,
      });
      canvas.renderAll();
    });

    canvas.on("mouse:up", () => {
      isDrawing.current = false;
      if (!blurBoxRef.current) return;

      blurBoxRef.current.set({ selectable: true });
      blurBoxRef.current.setCoords();

      // Apply blur immediately
      applyBlurEffect();

      // Hide border after blur applied
      const currentBox = blurBoxRef.current;
      setTimeout(() => {
        if (currentBox) {
          currentBox.set({ stroke: "transparent", strokeWidth: 0 });
          canvas.renderAll();
        }
      }, 200);

      // Object-level events for this blur box
      currentBox.on("moving", () => {
        currentBox.set({
          stroke: "#ff6b6b",
          strokeWidth: 2,
          strokeDashArray: [5, 5],
        });
        canvas.renderAll();
      });

      currentBox.on("modified", () => {
        setTimeout(() => {
          currentBox.set({ stroke: "transparent", strokeWidth: 0 });
          canvas.renderAll();
        }, 100);
        applyBlurEffect();
      });

      currentBox.on("selected", () => {
        currentBox.set({
          stroke: "#ff6b6b",
          strokeWidth: 2,
          strokeDashArray: [5, 5],
        });
        canvas.renderAll();
      });

      currentBox.on("deselected", () => {
        currentBox.set({ stroke: "transparent", strokeWidth: 0 });
        canvas.renderAll();
      });

      canvas.renderAll();
      afterToolAction();
      saveSnapshot();
    });
  }, [
    fabricCanvas,
    beforeToolActivate,
    afterToolAction,
    applyBlurEffect,
    saveSnapshot,
  ]);

  // Track blur box selection at canvas level
  useEffect(() => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;

    const handler = (e: any) => {
      const activeObject = e.selected?.[0];
      if (activeObject?.isBlurBox) {
        blurBoxRef.current = activeObject;
      }
    };

    canvas.on("selection:created", handler);
    return () => {
      canvas.off("selection:created", handler);
    };
  }, [fabricCanvas.current]);

  const reapplyAllBlurEffects = useCallback(() => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    canvas.getObjects().forEach((obj: any) => {
      if (obj.isBlurBox) applyBlurEffectForBox(obj);
    });
  }, [fabricCanvas, applyBlurEffectForBox]);

  return { activate, removeBlurBox, blurBoxRef, reapplyAllBlurEffects };
}
