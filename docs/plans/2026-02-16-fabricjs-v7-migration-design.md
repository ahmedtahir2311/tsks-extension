# Fabric.js v5 → v7 Migration Design

## Summary

Upgrade the crosscheck-extension screenshot annotation system from `fabric@5.5.1` + `fabric-history@2.0.0` to `fabric@7.x` with a custom undo/redo system. Simultaneously refactor the monolithic `image-editor/index.tsx` (1016 lines) into focused hooks.

## Goals

- Tree-shakeable Fabric.js imports (30-50% bundle size reduction)
- Built-in TypeScript types (remove reliance on community `@types/fabric`)
- Better React 18 compatibility (async `dispose()`, proper cleanup)
- Maintainable hook-per-tool architecture
- Replace incompatible `fabric-history` with a snapshot-based undo/redo system

## Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Target version | Fabric.js v7 (7.x) | Latest stable; avoids a second v6→v7 migration later. Node 20 requirement is irrelevant for browser extension. |
| Undo/Redo | Canvas snapshot stack | Simple, fits the existing pattern (toDataURL after every action). ~50-80 lines. |
| Refactoring scope | Full refactor into hooks | Extract each tool into its own hook for maintainability. |
| Architecture | Thin hooks + canvas manager | useCanvasManager owns lifecycle; tool hooks register/unregister handlers. |

## File Structure

```
src/components/image-editor/
├── index.tsx                    # Slim orchestrator component
├── hooks/
│   ├── useCanvasManager.ts      # Canvas lifecycle: init, dispose, resize, image loading
│   ├── useCanvasHistory.ts      # Snapshot-based undo/redo (replaces fabric-history)
│   ├── useDrawTool.ts           # PencilBrush free-hand drawing
│   ├── useShapeTool.ts          # Rectangle + Circle
│   ├── useLineTool.ts           # Line + Arrow (grouped Line+Triangle)
│   ├── useTextTool.ts           # IText placement + editing
│   ├── useBlurTool.ts           # Blur box creation + pixelation overlay
│   └── useDeleteHandler.ts      # Keyboard delete for selected objects / blur boxes
├── types.ts                     # Shared types (ToolName, CanvasManager, etc.)
├── icon-button.tsx              # Existing (unchanged)
└── utils.ts                     # Existing (unchanged)
```

## Hook Contracts

### useCanvasManager

```typescript
interface CanvasManager {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  fabricCanvas: React.MutableRefObject<Canvas | null>;
  loadImage: (base64: string) => Promise<void>;
  exportImage: () => void;  // toDataURL → Redux dispatch
}
```

Owns canvas creation, async dispose with disposed-flag guard, image loading via FabricImage.

### useCanvasHistory

```typescript
interface CanvasHistory {
  saveSnapshot: () => void;
  undo: () => Promise<void>;
  redo: () => Promise<void>;
  canUndo: boolean;
  canRedo: boolean;
}
```

- Max 30 snapshots
- Initial snapshot saved after background image loads
- Custom properties preserved via `toJSON(['isBlurBox', 'isArrow', 'isPixelationOverlay'])`
- Post-restore step re-links blur box → overlay references

### Tool Hooks

Each tool hook follows this pattern:

```typescript
interface ToolHook {
  activate: () => void;    // Register event handlers, set cursors
  deactivate: () => void;  // Remove event handlers, restore state
}
```

Tools call `saveSnapshot()` and `exportImage()` after completing actions.

## API Migration Map

### Imports

```typescript
// v5
import { fabric } from "fabric";
import "fabric-history";
const { Canvas, PencilBrush, Rect, Circle, IText } = fabric;

// v7
import { Canvas, PencilBrush, Rect, Circle, IText, FabricImage, Line, Triangle, Group, Path } from "fabric";
```

### Breaking Changes

| v5 API | v7 API | Call sites |
|--------|--------|-----------|
| `import { fabric } from "fabric"` | Named imports from `"fabric"` | All Fabric usage |
| `canvas.getPointer(event.e)` | `event.scenePoint` (on mouse events) | 11 call sites |
| `new fabric.Image(el, opts)` | `new FabricImage(el, opts)` | 2 call sites |
| `new fabric.Line(coords, opts)` | `new Line(coords, opts)` | 2 call sites |
| `new fabric.Triangle(opts)` | `new Triangle(opts)` | 1 call site |
| `new fabric.Group(objs, opts)` | `new Group(objs, opts)` | 1 call site |
| `canvas.setWidth(w)` / `canvas.setHeight(h)` | `canvas.width = w` / `canvas.height = h` | 2 call sites |
| `canvas.sendToBack(obj)` | `canvas.sendObjectToBack(obj)` | 1 call site |
| `canvas.bringToFront(obj)` | `canvas.bringObjectToFront(obj)` | 1 call site |
| `obj._objects` (Group internals) | `obj.getObjects()` | 1 call site |
| `obj instanceof fabric.Rect` | `obj instanceof Rect` | 4 call sites |
| `canvas.dispose()` (sync) | `canvas.dispose()` (async, fire-and-forget) | 2 call sites |
| `canvas.on()` / `canvas.off()` | `const disposer = canvas.on()` / `disposer()` | ~20 call sites |
| `fabric-history` undo/redo | Custom useCanvasHistory hook | 4 call sites |

### Group Layout Change

Fabric v7 groups use a layout manager (defaults to fit-content). For the arrow grouping (Line + Triangle), we may need to set `layoutManager: 'none'` or use `{ layout: 'fixed' }` to prevent the group from auto-resizing and repositioning children.

## Testing Plan

Manual testing (no automated tests exist for image editor):

### Core flow
- Screenshot capture → editor opens → background image loads
- Draw freehand (various colors)
- Draw rectangles, circles (including reverse-direction drawing)
- Draw lines and arrows (verify arrowhead angle)
- Place text (verify immediate editing mode)
- Blur: draw box → verify pixelation → move box → verify update → delete box → verify cleanup
- Color picker: change color on all object types including arrow groups
- Undo/Redo: perform 3-4 actions → undo all → redo 2 → verify
- Delete key: select object → Delete → verify removal

### Edge cases
- Rapid tool switching
- Undo past initial state (should stop at clean background)
- Redo after new action (redo stack clears)
- Component unmount during active drawing

### Bundle size verification
- `yarn prod:build` before and after migration
- Compare Fabric-related chunk sizes

## Error Handling

- `dispose()`: try/catch + disposed ref flag, guard all post-dispose operations
- `loadFromJSON()` (undo/redo): try/catch, leave canvas in current state on failure
- Image loading: existing `onload` pattern + `onerror` handler

## Rollback Plan

- Work on feature branch off `fixes/1.1.4`
- Old code preserved in git history
- If issues found in testing: `git revert` the branch
