import { useEffect, useRef, useState } from "react";
import { fabric } from "fabric";
import "fabric-history";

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
import { reduxStore } from "../../utils/redux-store.util";
import SelectIcon from "../../assets/icons/select-icon";
import { getToolStyle } from "./utils";

const { Canvas, PencilBrush, Rect, Circle, IText } = fabric;

const ImageEditor = ({ base64Image }) => {
  const canvasRef = useRef(null);
  const fabricCanvas = useRef(null);
  const [selectedColor, setSelectedColor] = useState("#E61B1B");
  const [showColorPicker, setShowColorPicker] = useState(false);

  const startDrawingCircle = useRef(false);
  const circleRef = useRef(null);
  const startDrawingLine = useRef(false);
  const lineRef = useRef(null);
  const startDrawing = useRef(false);
  const rectRef = useRef(null);
  const blurRef = useRef(null);
  const startDrawingArrow = useRef(false);
  const arrowRef = useRef(null);
  const arrowHeadRef = useRef(null);
  const [selectedTool, setSelectedTool] = useState(null);
  const blurredCanvasRef = useRef(null);
  const blurredImageRef = useRef(null);
  const [canUndoState, setCanUndoState] = useState(false);

  const makeImg = async (base64Image) => {
    if (!base64Image) return;

    const imgElement = new Image();
    imgElement.src = base64Image;
    imgElement.crossOrigin = "anonymous"; // Needed for some images
    const containerWidth = canvasRef.current.parentElement.clientWidth - 50;

    imgElement.onload = () => {
      const imgWidth = imgElement.width;

      const imgHeight = imgElement.height;

      // Scale width to fit canvas, maintain original height
      const scaleX = containerWidth / imgWidth;

      const fabricImg = new fabric.Image(imgElement, {
        left: 0,
        top: 0,
        scaleX,
        scaleY: scaleX,

        selectable: false,
        evented: false,
        hasControls: false,
      });

      fabricCanvas.current.setWidth(containerWidth);
      fabricCanvas.current.setHeight(imgHeight * scaleX);
      fabricCanvas.current.add(fabricImg);
      fabricCanvas.current.renderAll();
    };
  };

  useEffect(() => {
    if (!canvasRef.current) return;
    const containerWidth = canvasRef.current.parentElement.clientWidth - 50; // Subtract padding

    fabricCanvas.current = new Canvas(canvasRef.current, {
      selection: true,
      width: containerWidth,
      // excludeFromExport: true,
    });

    makeImg(base64Image);

    return () => {
      fabricCanvas.current.dispose();
      if (blurredCanvasRef.current) {
        blurredCanvasRef.current.dispose();
      }
    };
  }, [base64Image]);

  const beforeMouseDown = () => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");
    fabricCanvas.current.forEachObject((obj) => {
      obj._origSelectable = obj.selectable;
      obj.selectable = false;
    });
    fabricCanvas.current.renderAll();
  };

  const onMouseUp = (chooseSelect: boolean = true) => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");

    fabricCanvas.current.selection = true;
    fabricCanvas.current.defaultCursor = "default";
    fabricCanvas.current.hoverCursor = "default";

    fabricCanvas.current.forEachObject((obj) => {
      if (obj._origSelectable !== undefined) {
        obj.selectable = obj._origSelectable;
        delete obj._origSelectable;
      }
    });
    fabricCanvas.current.renderAll();

    const resultImage = fabricCanvas.current.toDataURL({
      format: "png",
      multiplier: 2,
    });

    reduxStore.dispatch({
      type: "updateImage",
      payload: resultImage,
    });
    if (chooseSelect) {
      setSelectedTool("Select");
    }
  };

  // Draw
  function enableDrawing(clr = selectedColor) {
    const brush = new PencilBrush(fabricCanvas.current);
    brush.color = clr;
    brush.width = 2;
    fabricCanvas.current.freeDrawingBrush = brush;
    fabricCanvas.current.freeDrawingBrush.color = clr; // Default color
    fabricCanvas.current.freeDrawingBrush.width = 2; // Brush thickness
    fabricCanvas.current.isDrawingMode = true;
    fabricCanvas.current.on("path:created", () => {
      reduxStore.dispatch({
        type: "updateImage",
        payload: fabricCanvas.current.toDataURL({
          format: "png",
          multiplier: 2,
        }),
      });

      fabricCanvas.current.renderAll();
    });
  }

  // Modified blur mode function to use the new approach
  const enableBlurMode = () => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");
    fabricCanvas.current.defaultCursor = "crosshair";

    fabricCanvas.current.on("mouse:down", (event) => {
      const pointer = fabricCanvas.current.getPointer(event.e);

      blurRef.current = new Rect({
        left: pointer.x,
        top: pointer.y,
        width: 0,
        height: 0,
        fill: "transparent",
        stroke: "black",
        strokeWidth: 1,
        strokeDashArray: [5, 5],
        selectable: false,
        evented: false,
        hasControls: false,
        lockMovementX: true,
        lockMovementY: true,
      });

      fabricCanvas.current.add(blurRef.current);
    });

    fabricCanvas.current.on("mouse:move", (event) => {
      if (!blurRef.current) return;

      const pointer = fabricCanvas.current.getPointer(event.e);
      const dottedBoundary = blurRef.current;
      dottedBoundary.set({
        width: pointer.x - dottedBoundary.left,
        height: pointer.y - dottedBoundary.top,
      });

      fabricCanvas.current.renderAll();
    });

    fabricCanvas.current.on("mouse:up", () => {
      if (!blurRef.current) return;
      fabricCanvas.current.remove(blurRef.current);
      const { left, top, width, height } = blurRef.current;

      // Get the area to blur from the canvas
      const sourceCanvas = fabricCanvas.current.toCanvasElement();

      // Create a clipped version
      const clipCanvas = document.createElement("canvas");
      clipCanvas.width = width;
      clipCanvas.height = height;
      const clipCtx = clipCanvas.getContext("2d", { willReadFrequently: true });

      // Draw the selected portion
      clipCtx.drawImage(
        sourceCanvas,
        left,
        top,
        width,
        height,
        0,
        0,
        width,
        height
      );

      // Create a blurred version
      fabric.Image.fromURL(clipCanvas.toDataURL(), (blurredImg) => {
        // Apply blur filter
        const filter = new fabric.Image.filters.Blur({ blur: 0.7 });
        blurredImg.filters.push(filter);
        blurredImg.applyFilters();

        blurredImageRef.current = blurredImg;
        blurredImg.set({
          left,
          top,
          isBlurGroup: true,
          // id: uuidv4(),
          hasControls: false,
          evented: false,
          lockMovementX: true,
          lockMovementY: true,
        });

        fabricCanvas.current.add(blurredImg);
        fabricCanvas.current.setActiveObject(blurredImg);

        blurredImg.on("scaling", function () {});

        blurredImg.on("mousedown", function () {});

        // blurredImg.on("mouseup", function () {
        //   updateBlurContent(blurredImg);
        // });

        blurredImg.on("modified", function () {});

        fabricCanvas.current.renderAll();
      });
      onMouseUp();

      blurRef.current = null;
    });
  };

  const updateBlurContent = (blurGroup) => {
    return;
    if (!blurGroup) return;

    const activeObj = fabricCanvas.current.getActiveObject();

    fabricCanvas.current.getObjects().forEach((obj) => {
      if (
        obj?.id &&
        obj?.id === activeObj?.id
        // && obj.isBlurGroup
      ) {
        fabricCanvas.current.remove(obj);
      }
    });

    // Get the current position and dimensions
    const { left, top, width, height, scaleX, scaleY } = blurGroup;
    const scaledWidth = width * scaleX;
    const scaledHeight = height * scaleY;

    // Remove the old blur group
    fabricCanvas.current.remove(blurGroup);

    // Get new source from current canvas state
    const sourceCanvas = fabricCanvas.current.toCanvasElement();

    // Create a clipped version for the new position
    const clipCanvas = document.createElement("canvas");
    clipCanvas.width = scaledWidth;
    clipCanvas.height = scaledHeight;
    const clipCtx = clipCanvas.getContext("2d", { willReadFrequently: true });

    // Draw the selected portion at new position
    clipCtx.drawImage(
      sourceCanvas,
      left,
      top,
      scaledWidth,
      scaledHeight,
      0,
      0,
      scaledWidth,
      scaledHeight
    );

    // Create a new blurred version
    fabric.Image.fromURL(clipCanvas.toDataURL(), (blurredImg) => {
      // Apply blur filter
      const filter = new fabric.Image.filters.Blur({ blur: 0.7 });
      blurredImg.filters.push(filter);
      blurredImg.applyFilters();

      blurredImg.set({
        left,
        top,
      });

      const newBlurGroup = blurredImg;

      // Save reference and add custom property
      newBlurGroup.isBlurGroup = true;
      // newBlurGroup.id = uuidv4();

      // Add to canvas
      fabricCanvas.current.add(blurredImg);
      fabricCanvas.current.setActiveObject(blurredImg);

      // Setup event handlers for the new group
      blurredImg.on("moving", function (e) {
        const activeObj = fabricCanvas.current.getActiveObject();

        fabricCanvas.current.getObjects().forEach((obj) => {
          if (
            obj?.id &&
            obj?.id === activeObj?.id
            // && obj.isBlurGroup
          ) {
            fabricCanvas.current.remove(obj);
          }
        });
      });

      blurredImg.on("scaling", function () {});

      blurredImg.on("mousedown", function () {});

      blurredImg.on("mouseup", function () {
        // onMouseUp();
        updateBlurContent(blurredImg);
        // onMouseUp();
      });

      blurredImg.on("modified", function () {});
      onMouseUp();

      fabricCanvas.current.renderAll();
    });
  };

  // Square
  const enableSqrMode = () => {
    beforeMouseDown();
    fabricCanvas.current.on("mouse:down", (event) => {
      fabricCanvas.current.selection = true;

      startDrawing.current = true;
      const pointer = fabricCanvas.current.getPointer(event.e);
      fabricCanvas.current.defaultCursor = "crosshair";
      fabricCanvas.current.hoverCursor = "crosshair";

      rectRef.current = new Rect({
        left: pointer.x,
        top: pointer.y,
        fill: "transparent",
        stroke: selectedColor,
        strokeWidth: 2,
        width: 0,
        height: 0,
        selectable: false,
      });

      fabricCanvas.current.add(rectRef.current);
    });

    fabricCanvas.current.on("mouse:move", (event) => {
      if (!startDrawing.current || !rectRef.current) return;

      const pointer = fabricCanvas.current.getPointer(event.e);
      const rect = rectRef.current;

      // rect.set({
      //   width: pointer.x - rect.left,
      //   height: pointer.y - rect.top,
      // });

      // Calculate width and handle right-to-left drawing
      const width = Math.abs(pointer.x - rect.left);
      const left = width < 0 ? pointer.x : rect.left;

      // Calculate height and handle bottom-to-top drawing
      const height = Math.abs(pointer.y - rect.top);
      const top = height < 0 ? pointer.y : rect.top;

      rect.set({
        left: rect.left,
        top: rect.top,
        width: width,
        height: height,
      });
      fabricCanvas.current.renderAll();
    });

    fabricCanvas.current.on("mouse:up", () => {
      fabricCanvas.current.defaultCursor = "default"; // Reset cursor
      startDrawing.current = false;
      if (rectRef.current) {
        rectRef.current.set({ selectable: true });
        rectRef.current.setCoords();
      }
      onMouseUp();
    });
  };

  // Circle
  const enableCircleDrawMode = () => {
    beforeMouseDown();

    fabricCanvas.current.on("mouse:down", (event) => {
      startDrawingCircle.current = true;
      const pointer = fabricCanvas.current.getPointer(event.e);

      circleRef.current = new Circle({
        left: pointer.x,
        top: pointer.y,
        fill: "transparent",
        stroke: selectedColor,
        strokeWidth: 2,
        radius: 0, // Start with 0 radius
        originX: "center",
        originY: "center",
        selectable: false,
      });

      fabricCanvas.current.add(circleRef.current);
    });

    fabricCanvas.current.on("mouse:move", (event) => {
      if (!startDrawingCircle.current || !circleRef.current) return;

      const pointer = fabricCanvas.current.getPointer(event.e);
      const radius = Math.sqrt(
        Math.pow(pointer.x - circleRef.current.left, 2) +
          Math.pow(pointer.y - circleRef.current.top, 2)
      );

      circleRef.current.set({ radius });
      fabricCanvas.current.renderAll();
    });

    fabricCanvas.current.on("mouse:up", () => {
      startDrawingCircle.current = false;
      fabricCanvas.current.defaultCursor = "default";
      if (circleRef.current)
        circleRef.current.set({ selectable: true, selected: true });

      onMouseUp();
    });
  };

  // Line
  const enableLineDrawMode = () => {
    beforeMouseDown();

    fabricCanvas.current.on("mouse:down", (event) => {
      startDrawingLine.current = true;
      const pointer = fabricCanvas.current.getPointer(event.e);

      lineRef.current = new fabric.Line(
        [pointer.x, pointer.y, pointer.x, pointer.y],
        {
          stroke: selectedColor,
          strokeWidth: 2,
          selectable: false,
        }
      );

      fabricCanvas.current.add(lineRef.current);
    });

    fabricCanvas.current.on("mouse:move", (event) => {
      if (!startDrawingLine.current || !lineRef.current) return;

      const pointer = fabricCanvas.current.getPointer(event.e);
      lineRef.current.set({ x2: pointer.x, y2: pointer.y });

      fabricCanvas.current.renderAll();
    });

    fabricCanvas.current.on("mouse:up", () => {
      startDrawingLine.current = false;
      fabricCanvas.current.defaultCursor = "default"; // Reset cursor
      if (lineRef.current) lineRef.current.set({ selectable: true });
      onMouseUp();
    });
  };

  // Arrow
  const enableArrowDrawMode = () => {
    beforeMouseDown();

    fabricCanvas.current.on("mouse:down", (event) => {
      startDrawingArrow.current = true;
      const pointer = fabricCanvas.current.getPointer(event.e);

      arrowRef.current = new fabric.Line(
        [pointer.x, pointer.y, pointer.x, pointer.y],
        {
          stroke: selectedColor,
          strokeWidth: 2,
          selectable: false,
          evented: false,
        }
      );

      arrowHeadRef.current = new fabric.Triangle({
        width: 14,
        height: 14,
        fill: selectedColor,
        originX: "center",
        originY: "center",
        selectable: false,
        evented: false,
      });

      fabricCanvas.current.add(arrowRef.current, arrowHeadRef.current);
    });

    fabricCanvas.current.on("mouse:move", (event) => {
      if (!startDrawingArrow.current || !arrowRef.current) return;

      const pointer = fabricCanvas.current.getPointer(event.e);

      // Update line end position
      arrowRef.current.set({ x2: pointer.x, y2: pointer.y });

      // Calculate angle
      const dx = pointer.x - arrowRef.current.x1;
      const dy = pointer.y - arrowRef.current.y1;
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      // Position arrowhead at the end of the line
      arrowHeadRef.current.set({
        left: pointer.x,
        top: pointer.y,
        angle: angle + 90,
      });

      fabricCanvas.current.renderAll();
    });

    fabricCanvas.current.on("mouse:up", () => {
      startDrawingArrow.current = false;

      // Group arrow with head
      const group = new fabric.Group([arrowRef.current, arrowHeadRef.current], {
        selectable: true,
        isArrow: true,
      });

      fabricCanvas.current.add(group);
      fabricCanvas.current.remove(arrowRef.current);
      fabricCanvas.current.remove(arrowHeadRef.current);

      onMouseUp();

      arrowRef.current = null;
      arrowHeadRef.current = null;

      fabricCanvas.current.renderAll();
    });
  };

  // Text
  const enableTextDrawMode = () => {
    beforeMouseDown();

    fabricCanvas.current.on("mouse:down", (event) => {
      const pointer = fabricCanvas.current.getPointer(event.e);

      const text = new IText("", {
        left: pointer.x,
        top: pointer.y,
        fill: selectedColor,
        fontSize: 22,
        fontWeight: "bold",
        editable: true,
      });

      fabricCanvas.current.add(text).setActiveObject(text);
      text.enterEditing(); // Make it immediately editable

      onMouseUp();
    });
  };

  // Undo
  const undo = () => {
    if (fabricCanvas.current.undo) {
      fabricCanvas.current.undo();
      setCanUndoState((prev) => !prev);
      enableSelect();
    }
  };

  // Redo
  const redo = () => {
    if (fabricCanvas.current.redo) {
      fabricCanvas.current.redo();
      setCanUndoState((prev) => !prev);
      enableSelect();
    }
  };

  function handleKeyDown(e) {
    const activeObject = fabricCanvas.current.getActiveObject();

    if (!activeObject) return;

    // Prevent deletion if an IText object is in editing mode
    if (activeObject.isEditing) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      const activeObjects = fabricCanvas.current.getActiveObjects();
      if (!activeObjects.length) return;

      activeObjects.forEach((obj) => fabricCanvas.current.remove(obj));

      fabricCanvas.current.discardActiveObject().renderAll();
    }
  }

  function enableSelect() {
    setSelectedTool("Select");
    fabricCanvas.current.forEachObject((obj) => {
      if (obj._origSelectable !== undefined) {
        obj.selectable = obj._origSelectable;
        delete obj._origSelectable;
      }
    });
    fabricCanvas.current.selection = true;
  }

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    fabricCanvas.current.on("object:added", function (e) {
      const obj = e.target;

      if (obj && obj.type === "image" && obj.filters?.[0]?.type === "Blur") {
        obj.set({
          evented: false,
          lockMovementX: true,
          lockMovementY: true,
          hasControls: false,
        });
        return;
        obj.on("moving", function (e) {
          const activeObj = fabricCanvas.current.getActiveObject();

          fabricCanvas.current.getObjects().forEach((obj) => {
            if (
              obj?.type === "image" &&
              obj.filters?.[0]?.type === "Blur"
              // && obj.id === activeObj?.id
            ) {
              fabricCanvas.current.remove(obj);
            }
          });
        });
        obj.on("moving", function (e) {
          const activeObj = fabricCanvas.current.getActiveObject();

          fabricCanvas.current.getObjects().forEach((obj) => {
            if (
              obj?.type === "image" &&
              obj.filters?.[0]?.type === "Blur"
              // && obj.id === activeObj?.id
            ) {
              fabricCanvas.current.remove(obj);
            }
          });
        });

        obj.on("mouseup", function () {
          updateBlurContent(obj);
        });
      }
    });

    // fabricCanvas.current.on("selection:created", handleGroup);
    // fabricCanvas.current.on("selection:updated", handleGroup);

    function handleGroup(e) {
      const group = e.selected && e.selected.length > 1 ? e.e.target : null;

      if (!group) return;
      group.lockMovementX = true;
      group.lockMovementY = true;
      let _selected = [];
      _selected = e.selected.filter((obj) => {
        return !obj.lockMovementX && !obj.lockMovementY;
      });
      e.set({
        lockMovementX: true,
      });
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toolsList = () => {
    return [
      {
        name: "Draw",
        icon: DrawIcon,
        tooltipText: "Draw",
        onClick: enableDrawing,
      },
      {
        name: "Rectangle",
        icon: RectangleIcon,
        tooltipText: "Rectangle",
        onClick: enableSqrMode,
      },
      {
        name: "Circle",
        icon: CircleIcon,
        tooltipText: "Circle",
        onClick: enableCircleDrawMode,
      },
      {
        name: "Arrow",
        icon: ArrowIcon,
        tooltipText: "Arrow",
        onClick: enableArrowDrawMode,
      },
      {
        name: "Line",
        icon: LineIcon,
        tooltipText: "Line",
        onClick: enableLineDrawMode,
      },
      {
        name: "Text",
        icon: AddTextIcon,
        tooltipText: "Text",
        onClick: enableTextDrawMode,
      },
      // {
      //   name: "Blur",
      //   icon: BlurIcon,
      //   tooltipText: "Blur",
      //   onClick: enableBlurMode,
      // },
      {
        name: "Select",
        icon: SelectIcon,
        tooltipText: "Select",
        onClick: enableSelect,
      },
      {
        name: "Undo",
        icon: UndoIcon,
        tooltipText: "Undo",
        onClick: undo,
        disabled: !fabricCanvas?.current?.canUndo(),
      },
      {
        name: "Redo",
        icon: RedoIcon,
        tooltipText: "Redo",
        onClick: redo,
        disabled: !fabricCanvas?.current?.canRedo(),
      },
    ];
  };

  const onIconClick = (tool) => {
    setSelectedTool(tool.name);

    if (tool.name !== "Draw") {
      fabricCanvas.current.isDrawingMode = false;
    }

    if (tool.name !== "Select") {
      fabricCanvas.current.selection = false; // Disable selection globally
    } else {
      fabricCanvas.current.selection = true;
      setSelectedTool("Select");
    }

    tool.onClick();
    setShowColorPicker(false);
  };

  return (
    <div
      style={{
        position: "relative",
        overflowY: "hidden",
        maxHeight: "90vh",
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
            onClick={() => {
              setShowColorPicker(!showColorPicker);
            }}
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
          {toolsList().map((tool) => (
            <IconButton
              key={tool.name}
              onClick={() => {
                onIconClick(tool);
              }}
              Icon={tool.icon}
              style={{ ...getToolStyle(selectedTool, tool.name) }}
              tooltip={tool.tooltipText}
              disabled={tool?.disabled}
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
              onClick={(clr) => {
                setSelectedColor(clr);
                if (selectedTool === "Draw") {
                  enableDrawing(clr);
                }
                setShowColorPicker(false);
                const activeObjects = fabricCanvas.current.getActiveObjects();

                activeObjects.forEach((obj) => {
                  if (
                    obj instanceof fabric.Rect ||
                    obj instanceof fabric.Circle ||
                    obj instanceof fabric.Line ||
                    obj instanceof fabric.Path
                  ) {
                    obj.set({
                      stroke: clr,
                    });
                  }

                  if (obj.fill && obj.fill !== "transparent") {
                    obj.set({
                      fill: clr,
                    });
                  }

                  if (obj?.isArrow) {
                    for (const o of obj._objects) {
                      o.set({
                        stroke: clr,
                        fill: clr,
                      });
                    }
                  }

                  const resultImage = fabricCanvas.current.toDataURL({
                    format: "png",
                    multiplier: 2,
                  });

                  reduxStore.dispatch({
                    type: "updateImage",
                    payload: resultImage,
                  });
                  fabricCanvas.current.renderAll();
                });
              }}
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
