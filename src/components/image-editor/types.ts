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
  onImageLoadedRef: React.MutableRefObject<(() => void) | null>;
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
