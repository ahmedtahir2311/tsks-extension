# Fabric.js v5 → v7 Migration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Upgrade fabric@5.5.1 + fabric-history@2.0.0 to fabric@7.x with tree-shakeable imports, custom undo/redo, and hook-per-tool architecture.

**Architecture:** Refactor monolithic `image-editor/index.tsx` (1016 lines) into a slim orchestrator + 8 focused hooks. Replace `fabric-history` with a snapshot-based undo/redo system using `toJSON/loadFromJSON`. All Fabric v5 APIs migrated to v7 equivalents (named imports, `event.scenePoint`, `FabricImage`, async `dispose`, etc.).

**Tech Stack:** Fabric.js 7.x, React 18, TypeScript, Vite 4

**Design doc:** `docs/plans/2026-02-16-fabricjs-v7-migration-design.md`

---

## Task 0: Baseline Bundle Size + Feature Branch

**Files:**
- None (shell commands only)

**Step 1: Record baseline bundle size**

Run: `cd /Users/hassabaig/Documents/Work/Crosscheck/Codebase/crosscheck-extension && yarn prod:build 2>&1 | tail -30`

Save the output (especially chunk sizes) to compare after migration.

**Step 2: Create feature branch**

```bash
git checkout -b feature/fabricjs-v7-migration
```

**Step 3: Commit**

```bash
git commit --allow-empty -m "chore: start fabric.js v5→v7 migration"
```

---

## Task 1: Upgrade Packages

**Files:**
- Modify: `package.json`

**Step 1: Remove fabric-history and old fabric, install fabric v7**

```bash
cd /Users/hassabaig/Documents/Work/Crosscheck/Codebase/crosscheck-extension
yarn remove fabric fabric-history
yarn add fabric@latest
```

**Step 2: Verify installation**

```bash
yarn list fabric
```

Expected: `fabric@7.x.x` (no fabric-history)

**Step 3: Verify the build still compiles (it will have import errors — that's expected)**

```bash
yarn build 2>&1 | head -30
```

Expected: TypeScript/import errors from `image-editor/index.tsx` referencing old API. This confirms the old code is broken and we need to migrate.

**Step 4: Commit**

```bash
git add package.json yarn.lock
git commit -m "chore: upgrade fabric 5.5.1 → 7.x, remove fabric-history"
```

---

## Task 2: Create Types File

**Files:**
- Create: `src/components/image-editor/types.ts`

**Step 1: Create the shared types file**

```typescript
// src/components/image-editor/types.ts
import type { Canvas, FabricObject } from "fabric";

export type ToolName =
  | "Draw"
  | "Rectangle"
  | "Circle"
  | "Arrow"
  | "Line"
  | "Text"
  | "Blur"
  | "Select"
  | null;

export interface CanvasManager {
  fabricCanvas: React.MutableRefObject<Canvas | null>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  loadImage: (base64: string) => void;
  exportImage: () => void;
  beforeToolActivate: () => void;
  afterToolAction: (chooseSelect?: boolean) => void;
  enableSelect: () => void;
}

export interface CanvasHistory {
  saveSnapshot: () => void;
  undo: () => Promise<void>;
  redo: () => Promise<void>;
  canUndo: boolean;
  canRedo: boolean;
}

export interface ToolHook {
  activate: () => void;
}

// Custom properties we add to Fabric objects.
// Fabric v7 allows arbitrary properties but we declare them for clarity.
export interface CustomFabricProps {
  isBlurBox?: boolean;
  isArrow?: boolean;
  isPixelationOverlay?: boolean;
  pixelationOverlay?: FabricObject | null;
  _origSelectable?: boolean;
}

// The custom property names array — used by toJSON to preserve them during serialization
export const CUSTOM_PROPERTIES = [
  "isBlurBox",
  "isArrow",
  "isPixelationOverlay",
] as const;
```

**Step 2: Commit**

```bash
git add src/components/image-editor/types.ts
git commit -m "feat: add shared types for image editor hooks"
```

---

## Task 3: Create useCanvasManager Hook

**Files:**
- Create: `src/components/image-editor/hooks/useCanvasManager.ts`

This hook owns the Fabric canvas lifecycle: initialization, disposal, image loading, and shared utilities that all tools need (`beforeToolActivate`, `afterToolAction`, `exportImage`, `enableSelect`).

**Step 1: Create the hook**

```typescript
// src/components/image-editor/hooks/useCanvasManager.ts
import { useEffect, useRef, useCallback } from "react";
import { Canvas, FabricImage } from "fabric";
import { reduxStore } from "../../../utils/redux-store.util";
import type { CanvasManager } from "../types";

export function useCanvasManager(
  base64Image: string,
  setSelectedTool: (tool: string | null) => void
): CanvasManager {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fabricCanvas = useRef<Canvas | null>(null);
  const disposedRef = useRef(false);

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current) return;
    disposedRef.current = false;
    const containerWidth =
      canvasRef.current.parentElement!.clientWidth - 50;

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
    const containerWidth =
      canvasRef.current!.parentElement!.clientWidth - 50;

    const imgElement = new Image();
    imgElement.crossOrigin = "anonymous";
    imgElement.src = base64;

    imgElement.onload = () => {
      if (disposedRef.current) return;

      const scaleX = containerWidth / imgElement.width;

      const fabricImg = new FabricImage(imgElement, {
        left: 0,
        top: 0,
        scaleX,
        scaleY: scaleX,
        selectable: false,
        evented: false,
        hasControls: false,
      });

      canvas.width = containerWidth;
      canvas.height = imgElement.height * scaleX;
      canvas.add(fabricImg);
      canvas.renderAll();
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
  };
}
```

**Step 2: Commit**

```bash
git add src/components/image-editor/hooks/useCanvasManager.ts
git commit -m "feat: add useCanvasManager hook (canvas lifecycle, image loading, shared utils)"
```

---

## Task 4: Create useCanvasHistory Hook

**Files:**
- Create: `src/components/image-editor/hooks/useCanvasHistory.ts`

Replaces `fabric-history`. Uses `toJSON/loadFromJSON` snapshot stack.

**Step 1: Create the hook**

```typescript
// src/components/image-editor/hooks/useCanvasHistory.ts
import { useRef, useState, useCallback } from "react";
import type { Canvas } from "fabric";
import { CUSTOM_PROPERTIES } from "../types";
import type { CanvasHistory } from "../types";

const MAX_HISTORY = 30;

export function useCanvasHistory(
  fabricCanvas: React.MutableRefObject<Canvas | null>,
  enableSelect: () => void
): CanvasHistory {
  const undoStack = useRef<string[]>([]);
  const redoStack = useRef<string[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const isRestoring = useRef(false);

  const saveSnapshot = useCallback(() => {
    const canvas = fabricCanvas.current;
    if (!canvas || isRestoring.current) return;

    const json = JSON.stringify(canvas.toJSON([...CUSTOM_PROPERTIES]));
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
      canvas.renderAll();

      enableSelect();
    } catch (err) {
      console.error("[ImageEditor] Undo failed:", err);
    } finally {
      isRestoring.current = false;
      setCanUndo(undoStack.current.length > 1);
      setCanRedo(redoStack.current.length > 0);
    }
  }, [fabricCanvas, enableSelect]);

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
      canvas.renderAll();

      enableSelect();
    } catch (err) {
      console.error("[ImageEditor] Redo failed:", err);
    } finally {
      isRestoring.current = false;
      setCanUndo(undoStack.current.length > 1);
      setCanRedo(redoStack.current.length > 0);
    }
  }, [fabricCanvas, enableSelect]);

  return { saveSnapshot, undo, redo, canUndo, canRedo };
}
```

**Step 2: Commit**

```bash
git add src/components/image-editor/hooks/useCanvasHistory.ts
git commit -m "feat: add useCanvasHistory hook (snapshot-based undo/redo, replaces fabric-history)"
```

---

## Task 5: Create useDrawTool Hook

**Files:**
- Create: `src/components/image-editor/hooks/useDrawTool.ts`

Migrates the freehand PencilBrush drawing tool. Key v7 change: `path:created` event handler.

**Step 1: Create the hook**

```typescript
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
```

**Step 2: Commit**

```bash
git add src/components/image-editor/hooks/useDrawTool.ts
git commit -m "feat: add useDrawTool hook (PencilBrush freehand drawing)"
```

---

## Task 6: Create useShapeTool Hook

**Files:**
- Create: `src/components/image-editor/hooks/useShapeTool.ts`

Combines Rectangle and Circle tools. Key v7 change: `event.scenePoint` instead of `canvas.getPointer(event.e)`.

**Step 1: Create the hook**

```typescript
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

        shapeRef.current.set({ width, height });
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
```

**Step 2: Commit**

```bash
git add src/components/image-editor/hooks/useShapeTool.ts
git commit -m "feat: add useShapeTool hook (rectangle + circle with v7 scenePoint API)"
```

---

## Task 7: Create useLineTool Hook

**Files:**
- Create: `src/components/image-editor/hooks/useLineTool.ts`

Handles both Line and Arrow tools. Key v7 changes: `Line`, `Triangle`, `Group` are direct imports; `Group` may need layout config; `event.scenePoint`.

**Step 1: Create the hook**

```typescript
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
```

**Step 2: Commit**

```bash
git add src/components/image-editor/hooks/useLineTool.ts
git commit -m "feat: add useLineTool hook (line + arrow with v7 Group API)"
```

---

## Task 8: Create useTextTool Hook

**Files:**
- Create: `src/components/image-editor/hooks/useTextTool.ts`

**Step 1: Create the hook**

```typescript
// src/components/image-editor/hooks/useTextTool.ts
import { useCallback } from "react";
import { IText } from "fabric";
import type { Canvas, TPointerEventInfo } from "fabric";

export function useTextTool(
  fabricCanvas: React.MutableRefObject<Canvas | null>,
  beforeToolActivate: () => void,
  afterToolAction: () => void,
  saveSnapshot: () => void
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
          fill: color,
          fontSize: 22,
          fontWeight: "bold",
          editable: true,
        });

        canvas.add(text);
        canvas.setActiveObject(text);
        text.enterEditing();

        afterToolAction();
        saveSnapshot();
      });
    },
    [fabricCanvas, beforeToolActivate, afterToolAction, saveSnapshot]
  );

  return { activate };
}
```

**Step 2: Commit**

```bash
git add src/components/image-editor/hooks/useTextTool.ts
git commit -m "feat: add useTextTool hook (IText placement + editing)"
```

---

## Task 9: Create useBlurTool Hook

**Files:**
- Create: `src/components/image-editor/hooks/useBlurTool.ts`

This is the most complex tool — blur box creation, pixelation overlay via native Canvas2D, object-level events for move/select/deselect, and overlay lifecycle management. Key v7 changes: `event.scenePoint`, `FabricImage`, `sendObjectToBack`, `bringObjectToFront`.

**Step 1: Create the hook**

```typescript
// src/components/image-editor/hooks/useBlurTool.ts
import { useRef, useCallback } from "react";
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

        tempCtx.save();
        tempCtx.beginPath();
        tempCtx.rect(
          blurBox.left,
          blurBox.top,
          blurBox.width,
          blurBox.height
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

      const originalDataURL = (backgroundImg as FabricObject).toDataURL({
        format: "png",
        multiplier: 1,
      });
      img.src = originalDataURL;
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

      blurBoxRef.current = new Rect({
        left: pointer.x,
        top: pointer.y,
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

      const width = Math.abs(pointer.x - blurBox.left);
      const height = Math.abs(pointer.y - blurBox.top);

      blurBox.set({ width, height });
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

  return { activate, removeBlurBox, blurBoxRef };
}
```

**Step 2: Commit**

```bash
git add src/components/image-editor/hooks/useBlurTool.ts
git commit -m "feat: add useBlurTool hook (blur box + pixelation overlay with v7 APIs)"
```

---

## Task 10: Create useDeleteHandler Hook

**Files:**
- Create: `src/components/image-editor/hooks/useDeleteHandler.ts`

**Step 1: Create the hook**

```typescript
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
```

**Step 2: Commit**

```bash
git add src/components/image-editor/hooks/useDeleteHandler.ts
git commit -m "feat: add useDeleteHandler hook (keyboard delete for objects + blur boxes)"
```

---

## Task 11: Create Hooks Barrel Export

**Files:**
- Create: `src/components/image-editor/hooks/index.ts`

**Step 1: Create barrel export**

```typescript
// src/components/image-editor/hooks/index.ts
export { useCanvasManager } from "./useCanvasManager";
export { useCanvasHistory } from "./useCanvasHistory";
export { useDrawTool } from "./useDrawTool";
export { useShapeTool } from "./useShapeTool";
export { useLineTool } from "./useLineTool";
export { useTextTool } from "./useTextTool";
export { useBlurTool } from "./useBlurTool";
export { useDeleteHandler } from "./useDeleteHandler";
```

**Step 2: Commit**

```bash
git add src/components/image-editor/hooks/index.ts
git commit -m "chore: add hooks barrel export"
```

---

## Task 12: Rewrite ImageEditor Component (Orchestrator)

**Files:**
- Modify: `src/components/image-editor/index.tsx` (full rewrite)

This is the core task — rewrite the 1016-line monolith into a slim orchestrator that wires hooks together. All Fabric logic lives in hooks; this component handles React state (selectedTool, selectedColor, showColorPicker) and renders the toolbar + canvas.

**Step 1: Rewrite index.tsx**

Replace the entire contents of `src/components/image-editor/index.tsx` with:

```typescript
import { useState, useEffect } from "react";
import { Rect, Circle, Line, Path } from "fabric";

import ColorPicker from "../color-picker";
import IconButton from "./icon-button";

import ArrowIcon from "../../assets/icons/arrowIcon";
import DrawIcon from "../../assets/icons/drawIcon";
import LineIcon from "../../assets/icons/lineIcon";
import RectangleIcon from "../../assets/icons/rectangleIcon";
import RedoIcon from "../../assets/icons/redoIcon";
import AddTextIcon from "../../assets/icons/textIcon";
import UndoIcon from "../../assets/icons/undoIcon";
import CircleIcon from "../../assets/icons/circleIcon";
import BlurIcon from "../../assets/icons/blur-icon";
import SelectIcon from "../../assets/icons/select-icon";
import { getToolStyle } from "./utils";

import {
  useCanvasManager,
  useCanvasHistory,
  useDrawTool,
  useShapeTool,
  useLineTool,
  useTextTool,
  useBlurTool,
  useDeleteHandler,
} from "./hooks";
import type { ToolName } from "./types";

const ImageEditor = ({ base64Image }: { base64Image: string }) => {
  const [selectedColor, setSelectedColor] = useState("#E61B1B");
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [selectedTool, setSelectedTool] = useState<ToolName>(null);

  // Core canvas manager
  const {
    canvasRef,
    fabricCanvas,
    exportImage,
    beforeToolActivate,
    afterToolAction,
    enableSelect,
  } = useCanvasManager(base64Image, setSelectedTool);

  // History (undo/redo)
  const { saveSnapshot, undo, redo, canUndo, canRedo } = useCanvasHistory(
    fabricCanvas,
    enableSelect
  );

  // Save initial snapshot once canvas is ready
  useEffect(() => {
    // Small delay to ensure image has loaded
    const timer = setTimeout(() => {
      if (fabricCanvas.current) {
        saveSnapshot();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [base64Image]);

  // Tool hooks
  const drawTool = useDrawTool(fabricCanvas, exportImage, saveSnapshot);
  const shapeTool = useShapeTool(
    fabricCanvas,
    beforeToolActivate,
    afterToolAction,
    saveSnapshot
  );
  const lineTool = useLineTool(
    fabricCanvas,
    beforeToolActivate,
    afterToolAction,
    saveSnapshot
  );
  const textTool = useTextTool(
    fabricCanvas,
    beforeToolActivate,
    afterToolAction,
    saveSnapshot
  );
  const blurTool = useBlurTool(
    fabricCanvas,
    beforeToolActivate,
    afterToolAction,
    exportImage,
    saveSnapshot
  );

  // Delete handler
  useDeleteHandler(fabricCanvas, blurTool.removeBlurBox, exportImage, saveSnapshot);

  // Track blur box selection at canvas level
  useEffect(() => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;

    canvas.on("selection:created", (e: any) => {
      const activeObject = e.selected?.[0];
      if (activeObject?.isBlurBox) {
        blurTool.blurBoxRef.current = activeObject;
      }
    });
  }, [fabricCanvas.current]);

  const toolsList = [
    {
      name: "Draw" as ToolName,
      icon: DrawIcon,
      tooltipText: "Draw",
      onClick: () => drawTool.activate(selectedColor),
    },
    {
      name: "Rectangle" as ToolName,
      icon: RectangleIcon,
      tooltipText: "Rectangle",
      onClick: () => shapeTool.activateRect(selectedColor),
    },
    {
      name: "Circle" as ToolName,
      icon: CircleIcon,
      tooltipText: "Circle",
      onClick: () => shapeTool.activateCircle(selectedColor),
    },
    {
      name: "Arrow" as ToolName,
      icon: ArrowIcon,
      tooltipText: "Arrow",
      onClick: () => lineTool.activateArrow(selectedColor),
    },
    {
      name: "Line" as ToolName,
      icon: LineIcon,
      tooltipText: "Line",
      onClick: () => lineTool.activateLine(selectedColor),
    },
    {
      name: "Text" as ToolName,
      icon: AddTextIcon,
      tooltipText: "Text",
      onClick: () => textTool.activate(selectedColor),
    },
    {
      name: "Blur" as ToolName,
      icon: BlurIcon,
      tooltipText: "Blur (Hide sensitive info)",
      onClick: () => blurTool.activate(),
    },
    {
      name: "Select" as ToolName,
      icon: SelectIcon,
      tooltipText: "Select",
      onClick: () => enableSelect(),
    },
    {
      name: "Undo" as ToolName,
      icon: UndoIcon,
      tooltipText: "Undo",
      onClick: () => undo(),
      disabled: !canUndo,
    },
    {
      name: "Redo" as ToolName,
      icon: RedoIcon,
      tooltipText: "Redo",
      onClick: () => redo(),
      disabled: !canRedo,
    },
  ];

  const onIconClick = (tool: (typeof toolsList)[number]) => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;

    setSelectedTool(tool.name);

    if (tool.name !== "Draw") {
      canvas.isDrawingMode = false;
      canvas.defaultCursor = "default";
      canvas.hoverCursor = "default";
      canvas.freeDrawingCursor = "crosshair";
    }

    if (tool.name !== "Select") {
      canvas.selection = false;
    } else {
      canvas.selection = true;
      setSelectedTool("Select");
    }

    tool.onClick();
    setShowColorPicker(false);
  };

  const handleColorChange = (clr: string) => {
    setSelectedColor(clr);
    if (selectedTool === "Draw") {
      drawTool.activate(clr);
    }
    setShowColorPicker(false);

    const canvas = fabricCanvas.current;
    if (!canvas) return;

    const activeObjects = canvas.getActiveObjects();
    activeObjects.forEach((obj: any) => {
      if (
        obj instanceof Rect ||
        obj instanceof Circle ||
        obj instanceof Line ||
        obj instanceof Path
      ) {
        obj.set({ stroke: clr });
      }

      if (obj.fill && obj.fill !== "transparent") {
        obj.set({ fill: clr });
      }

      if (obj.isArrow) {
        for (const o of obj.getObjects()) {
          o.set({ stroke: clr, fill: clr });
        }
      }
    });

    exportImage();
    saveSnapshot();
    canvas.renderAll();
  };

  return (
    <div
      style={{
        position: "relative",
        overflowY: "hidden",
        maxHeight: "86vh",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "40px 28px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          background: "white",
          padding: "7px",
          minWidth: "30px",
          borderRadius: "10px",
          width: "fit-content",
          margin: "0px auto",
          position: "sticky",
          top: "0px",
          zIndex: 1,
          boxShadow: "0px 4px 4px 0px #00000040",
        }}
      >
        <div
          className="iconContainer"
          style={{
            display: "flex",
            flexDirection: "row",
            gap: "4px",
            position: "relative",
            flexWrap: "wrap",
            maxWidth: "100%",
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{
              cursor: "pointer",
              borderRadius: "50%",
              padding: "8px",
              minWidth: "30px",
            }}
            onClick={() => setShowColorPicker(!showColorPicker)}
          >
            <circle cx="12" cy="12" r="12" fill={selectedColor} />
          </svg>
          <span
            style={{
              border: "1px solid rgb(226 226 226)",
              height: "20px",
              marginLeft: "3px",
              padding: "8px 0px",
            }}
          />
          {toolsList.map((tool) => (
            <IconButton
              key={tool.name}
              onClick={() => onIconClick(tool)}
              Icon={tool.icon}
              style={{ ...getToolStyle(selectedTool, tool.name) }}
              tooltip={tool.tooltipText}
              disabled={tool.disabled}
            />
          ))}
        </div>
        {showColorPicker && (
          <div
            style={{
              padding: "8px",
              background: "white",
              boxShadow: "rgba(0, 0, 0, 0.1) 0px 2px 12px",
              top: "60px",
              position: "absolute",
              zIndex: 1,
              borderRadius: "10px",
              margin: "0 10px",
            }}
          >
            <ColorPicker
              selectedColor={selectedColor}
              onClick={handleColorChange}
            />
          </div>
        )}
      </div>
      <canvas
        ref={canvasRef}
        height={800}
        style={{
          width: "100%",
          height: "auto",
          marginTop: "0px",
        }}
      />
    </div>
  );
};

export default ImageEditor;
```

**Step 2: Verify build compiles**

```bash
cd /Users/hassabaig/Documents/Work/Crosscheck/Codebase/crosscheck-extension && yarn build 2>&1
```

Expected: Build succeeds or has minor TypeScript issues to fix.

**Step 3: Fix any TypeScript errors**

Address any type errors from the build. Common issues to watch for:
- `TPointerEventInfo` may need to be imported as `TPointerEventInfo<MouseEvent>`
- `FabricObject` custom properties need `as any` casts
- `canvas.add()` no longer returns `this` (no chaining with `.setActiveObject()`)

**Step 4: Commit**

```bash
git add src/components/image-editor/index.tsx
git commit -m "feat: rewrite ImageEditor as slim orchestrator using hook-per-tool architecture"
```

---

## Task 13: Build Verification + Fix TypeScript Errors

**Files:**
- Modify: Any files with TypeScript errors from previous tasks

**Step 1: Run full build**

```bash
cd /Users/hassabaig/Documents/Work/Crosscheck/Codebase/crosscheck-extension && yarn prod:build 2>&1
```

**Step 2: Fix all TypeScript and build errors**

Iterate until the build passes cleanly. Common fixes:

1. **Import types correctly:**
   - If `TPointerEventInfo` doesn't exist, use the event parameter typed as `any` and access `.scenePoint`
   - Import `FabricObject` from `"fabric"` for type annotations

2. **Custom properties on Fabric objects:**
   - Use `(obj as any).isBlurBox` pattern for custom properties
   - Fabric v7 doesn't have a built-in way to declare custom properties on the type

3. **canvas.add().setActiveObject() chaining:**
   - Split into `canvas.add(obj); canvas.setActiveObject(obj);`

4. **Group layout issues:**
   - If arrows look wrong after grouping, try passing `{ layoutManager: new LayoutManager() }` or check if Group constructor signature changed

**Step 3: Commit fixes**

```bash
git add -A
git commit -m "fix: resolve TypeScript errors from v7 migration"
```

---

## Task 14: Bundle Size Comparison

**Files:**
- None (verification only)

**Step 1: Run production build and compare**

```bash
cd /Users/hassabaig/Documents/Work/Crosscheck/Codebase/crosscheck-extension && yarn prod:build 2>&1 | tail -30
```

Compare chunk sizes with the baseline from Task 0. The fabric-related chunks should be smaller due to tree-shaking of unused Fabric classes.

**Step 2: Document findings**

Note the before/after sizes. If the bundle didn't shrink as expected, check if Vite is properly tree-shaking the named imports. May need to verify that no file does `import * from "fabric"` or re-exports the full namespace.

---

## Task 15: Manual Testing Checklist

**Files:**
- None (manual testing)

Load the extension in Chrome (`yarn build` → load unpacked from `dist/`) and test every annotation feature:

**Step 1: Background image loading**
- Capture a screenshot → editor should open → background image should render at correct scale

**Step 2: Draw tool**
- Select Draw → draw freehand strokes → verify color matches selected color
- Change color → draw again → verify new color applied
- Verify custom pencil cursor appears

**Step 3: Rectangle tool**
- Select Rectangle → draw rectangle → verify stroke color
- Draw right-to-left and bottom-to-top → should still work

**Step 4: Circle tool**
- Select Circle → draw circle → verify stroke color and radius

**Step 5: Line tool**
- Select Line → draw line → verify straight line with correct color

**Step 6: Arrow tool**
- Select Arrow → draw arrow → verify arrowhead angle follows direction
- Verify arrowhead and line are grouped (move arrow → both move together)

**Step 7: Text tool**
- Select Text → click canvas → verify IText appears in editing mode
- Type text → verify it renders with correct color and font

**Step 8: Blur tool**
- Select Blur → draw blur box → verify pixelation applied to region
- Move blur box → verify pixelation follows
- Select blur box → verify border appears; deselect → border hides
- Delete blur box → verify overlay also removed

**Step 9: Color picker**
- Select an object → open color picker → change color → verify object updates
- Verify arrow groups update (both line stroke and triangle fill)

**Step 10: Undo/Redo**
- Draw 3-4 shapes → Undo → verify last shape removed
- Undo all → verify back to clean background
- Redo 2 → verify shapes return
- Draw new shape → verify redo stack cleared (Redo button disabled)

**Step 11: Delete**
- Select object → press Delete → verify removal
- Select blur box → press Delete → verify box + overlay removed

**Step 12: Select tool**
- Switch to Select → verify all objects become selectable
- Verify cursor returns to default

**Step 13: Fix any issues found**

If any tool doesn't work correctly, fix in the relevant hook file.

```bash
git add -A
git commit -m "fix: address issues found during manual testing"
```

---

## Task 16: Final Cleanup

**Files:**
- Modify: `src/components/image-editor/index.tsx` (if any `TODO` or `console.log` remain)
- Verify: `src/components/index.ts` (ensure ImageEditor is still exported)

**Step 1: Check the component barrel export**

Read `src/components/index.ts` and verify `ImageEditor` is still exported correctly.

**Step 2: Remove any leftover references to fabric-history**

```bash
grep -r "fabric-history" src/ --include="*.ts" --include="*.tsx"
```

Expected: No results.

**Step 3: Remove any leftover `fabric.` namespace usage**

```bash
grep -r "fabric\." src/components/image-editor/ --include="*.ts" --include="*.tsx"
```

Expected: No results (all should use named imports).

**Step 4: Final commit**

```bash
git add -A
git commit -m "chore: final cleanup, remove all fabric v5 remnants"
```

---

## Summary

| Task | Description | New/Modified Files |
|------|-------------|-------------------|
| 0 | Baseline + branch | — |
| 1 | Upgrade packages | `package.json` |
| 2 | Types file | `types.ts` |
| 3 | useCanvasManager | `hooks/useCanvasManager.ts` |
| 4 | useCanvasHistory | `hooks/useCanvasHistory.ts` |
| 5 | useDrawTool | `hooks/useDrawTool.ts` |
| 6 | useShapeTool | `hooks/useShapeTool.ts` |
| 7 | useLineTool | `hooks/useLineTool.ts` |
| 8 | useTextTool | `hooks/useTextTool.ts` |
| 9 | useBlurTool | `hooks/useBlurTool.ts` |
| 10 | useDeleteHandler | `hooks/useDeleteHandler.ts` |
| 11 | Hooks barrel export | `hooks/index.ts` |
| 12 | Rewrite orchestrator | `index.tsx` |
| 13 | Build verification | Various (fix errors) |
| 14 | Bundle size comparison | — |
| 15 | Manual testing | Various (fix bugs) |
| 16 | Final cleanup | Various |
