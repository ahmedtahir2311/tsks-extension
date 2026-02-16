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
