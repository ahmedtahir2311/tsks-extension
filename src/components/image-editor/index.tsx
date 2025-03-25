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

const { Canvas, PencilBrush } = fabric;

const ImageEditor = ({ base64Image }) => {
  const canvasRef = useRef(null);
  const fabricCanvas = useRef(null);
  const [selectedColor, setSelectedColor] = useState("#E61B1B");
  const [showColorPicker, setShowColorPicker] = useState(false);
  console.log("showColorPicker: ", showColorPicker);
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

  const [canvasWidth, setCanvasWidth] = useState(0);
  const canvasContainerRef = useRef(null);

  const makeImg = async (base64Image) => {
    if (!base64Image) return;

    const imgElement = new Image();
    imgElement.src = base64Image;
    imgElement.crossOrigin = "anonymous"; // Needed for some images
    const containerWidth = canvasRef.current.parentElement.clientWidth - 50;
    console.log("containerWidth: ", containerWidth);

    // Maintain aspect ratio
    // const scale = Math.min(canvasWidth / imgWidth, canvasHeight / imgHeight);
    const canvasWidth = fabricCanvas.current.width;
    console.log("canvasWidth: ", canvasWidth);
    const canvasHeight = fabricCanvas.current.height;
    console.log("canvasHeight: ", canvasHeight);
    // console.log('scale: ', scale);
    imgElement.onload = () => {
      const imgWidth = imgElement.width;
      console.log("imgWidth: ", imgWidth);
      const imgHeight = imgElement.height;
      console.log("imgHeight: ", imgHeight);

      // Scale width to fit canvas, maintain original height
      const scaleX = containerWidth / imgWidth;
      const scale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);

      const fabricImg = new fabric.Image(imgElement, {
        left: 0,
        top: 0,

        // Last working
        // scaleX:
        //   fabricCanvas.current.width / imgElement.width > 2
        //     ? 2
        //     : fabricCanvas.current.width / imgElement.width,
        // scaleY: fabricCanvas.current.height / imgElement.height,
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
    });

    makeImg(base64Image);

    return () => {
      fabricCanvas.current.dispose();
      if (blurredCanvasRef.current) {
        blurredCanvasRef.current.dispose();
      }
    };
  }, [base64Image]);

  const getToolStyle = (tool) => {
    return selectedTool === tool ? { backgroundColor: "#d9d9d9" } : {};
  };

  // Draw
  function enableDrawing(clr = selectedColor) {
    const brush = new PencilBrush(fabricCanvas.current);
    brush.color = clr;
    brush.width = 5;
    fabricCanvas.current.freeDrawingBrush = brush;
    fabricCanvas.current.freeDrawingBrush.color = clr; // Default color
    fabricCanvas.current.freeDrawingBrush.width = 5; // Brush thickness
    fabricCanvas.current.isDrawingMode = true;
    onMouseUp();
    setSelectedTool("Draw");
  }

  const onMouseUp = () => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");

    fabricCanvas.current.selection = true;
    fabricCanvas.current.defaultCursor = "default";
    fabricCanvas.current.hoverCursor = "default";

    const resultImage = fabricCanvas.current.toDataURL();

    reduxStore.dispatch({
      type: "updateImage",
      payload: resultImage,
    });
    setSelectedTool("Select");
  };

  // Modified blur mode function to use the new approach
  const enableBlurMode = () => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");
    fabricCanvas.current.defaultCursor = "crosshair";

    fabricCanvas.current.on("mouse:down", (event) => {
      const pointer = fabricCanvas.current.getPointer(event.e);

      blurRef.current = new fabric.Rect({
        left: pointer.x,
        top: pointer.y,
        width: 0,
        height: 0,
        fill: "transparent",
        stroke: "black",
        strokeWidth: 1,
        strokeDashArray: [5, 5],
        selectable: true,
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
        });

        fabricCanvas.current.add(blurredImg);
        fabricCanvas.current.setActiveObject(blurredImg);

        // Update content on interaction
        blurredImg.on("moving", function () {
          fabricCanvas.current.getObjects().forEach((obj) => {
            if (obj.isBlurGroup) {
              fabricCanvas.current.remove(obj);
            }
          });
        });

        blurredImg.on("scaling", function () {});

        blurredImg.on("mousedown", function () {});

        blurredImg.on("mouseup", function () {
          onMouseUp();
          updateBlurContent(blurredImg);
          onMouseUp();
        });

        blurredImg.on("modified", function () {});

        onMouseUp();
        fabricCanvas.current.renderAll();
      });
      onMouseUp();

      blurRef.current = null;
    });

    // Function to update blur content when moved
  };
  const updateBlurContent = (blurGroup) => {
    if (!blurGroup) return;
    fabricCanvas.current.getObjects().forEach((obj) => {
      if (obj.isBlurGroup) {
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

      // Add to canvas
      fabricCanvas.current.add(blurredImg);
      fabricCanvas.current.setActiveObject(blurredImg);

      // Setup event handlers for the new group
      blurredImg.on("moving", function (e) {
        fabricCanvas.current.getObjects().forEach((obj) => {
          if (obj.isBlurGroup) {
            fabricCanvas.current.remove(obj);
          }
        });

        // const dottedBorder = new fabric.Rect({
        //   left: e.x,
        //   top: e.y,
        //   width: 100,
        //   height: 100,
        //   fill: "transparent",
        //   stroke: "black",
        //   strokeWidth: 1,
        //   strokeDashArray: [5, 5],
        //   selectable: true,
        //   // isBlurGroup: true,
        // });

        // fabricCanvas.current.add(dottedBorder);
      });

      blurredImg.on("scaling", function () {
        // updateBlurContent(blurredImg);
      });

      blurredImg.on("mousedown", function () {});

      blurredImg.on("mouseup", function () {
        onMouseUp();
        updateBlurContent(blurredImg);
        onMouseUp();
      });

      blurredImg.on("modified", function () {});
      onMouseUp();

      fabricCanvas.current.renderAll();
      onMouseUp();
    });
    // onMouseUp();
  };

  // Square
  const enableSqrMode = () => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");
    fabricCanvas.current.on("mouse:down", (event) => {
      startDrawing.current = true;
      const pointer = fabricCanvas.current.getPointer(event.e);
      fabricCanvas.current.defaultCursor = "crosshair";
      fabricCanvas.current.hoverCursor = "crosshair";

      rectRef.current = new fabric.Rect({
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
      const width = pointer.x - rect.left;
      const left = width < 0 ? pointer.x : rect.left;

      // Calculate height and handle bottom-to-top drawing
      const height = pointer.y - rect.top;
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
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");
    fabricCanvas.current.defaultCursor = "crosshair"; // Change cursor

    fabricCanvas.current.on("mouse:down", (event) => {
      startDrawingCircle.current = true;
      const pointer = fabricCanvas.current.getPointer(event.e);

      circleRef.current = new fabric.Circle({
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
      fabricCanvas.current.defaultCursor = "default"; // Reset cursor
      if (circleRef.current)
        circleRef.current.set({ selectable: true, selected: true });
      fabricCanvas.current.setActiveObject(circleRef.current);

      onMouseUp();
    });
  };

  // Line
  const enableLineDrawMode = () => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");
    fabricCanvas.current.defaultCursor = "crosshair"; // Change cursor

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
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");

    fabricCanvas.current.defaultCursor = "crosshair";
    fabricCanvas.current.hoverCursor = "crosshair";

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
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");

    fabricCanvas.current.defaultCursor = "crosshair";
    fabricCanvas.current.hoverCursor = "crosshair";

    fabricCanvas.current.on("mouse:down", (event) => {
      const pointer = fabricCanvas.current.getPointer(event.e);

      const text = new fabric.IText("DoubleTap", {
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

  const undo = () => {
    fabricCanvas.current.undo && fabricCanvas.current.undo();
    enableSelect();
  };

  // Redo
  const redo = () => {
    fabricCanvas.current.redo && fabricCanvas.current.redo();
    enableSelect();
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
    fabricCanvas.current.selection = true;
  }
  const attachBlurEvents = (blurredImg) => {
    blurredImg.on("moving", function (e) {});

    blurredImg.on("scaling", function () {
      // updateBlurContent(blurredImg);
    });

    blurredImg.on("mousedown", function () {});

    blurredImg.on("mouseup", function () {
      // updateBlurContent(blurredImg);
    });

    blurredImg.on("modified", function () {});
  };

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    fabricCanvas.current.on("object:added", function (e) {
      const obj = e.target;

      // if (obj && obj.isBlurGroup) {
      if (obj && obj.type === "image" && obj.filters?.[0]?.type === "Blur") {
        attachBlurEvents(obj);
        obj.on("moving", function (e) {
          fabricCanvas.current.getObjects().forEach((obj) => {
            if (obj?.type === "image" && obj.filters?.[0]?.type === "Blur") {
              fabricCanvas.current.remove(obj);
            }
          });
        });

        obj.on("scaling", function () {
          // updateBlurContent(obj);
        });

        obj.on("mousedown", function () {});

        obj.on("mouseup", function () {
          updateBlurContent(obj);
        });

        obj.on("modified", function () {});
      }
    });
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toolsList = [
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
    {
      name: "Blur",
      icon: BlurIcon,
      tooltipText: "Blur",
      onClick: enableBlurMode,
    },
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
    },
    {
      name: "Redo",
      icon: RedoIcon,
      tooltipText: "Redo",
      onClick: redo,
    },
  ];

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
        padding: "0 25px",
        overflowY: "scroll",
        maxHeight: "90vh",
        height: "100%",
      }}
    >
      <div
        style={{
          background: "white",
          padding: "7px",
          boxShadow: "rgba(0, 0, 0, 0.1) 0px 2px 12px",
          minWidth: "30px",
          borderRadius: "10px",
          width: "fit-content",
          margin: "35px auto",
          marginBottom: "12px",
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
          {toolsList.map((tool) => (
            <IconButton
              key={tool.name}
              onClick={() => onIconClick(tool)}
              Icon={tool.icon}
              style={{ ...getToolStyle(tool.name) }}
              tooltip={tool.tooltipText}
            />
          ))}
        </div>
        {showColorPicker && (
          <div
            style={{
              padding: "8px",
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
              }}
            />
          </div>
        )}
      </div>
      <canvas
        ref={canvasRef}
        // width={500}
        height={600}
        // style={{
        // width: "100%",
        // height: "auto",
        // maxHeight: "800px !important",
        // }}
        style={{
          width: "100%",
          height: "auto",
        }}
      />
    </div>
  );
};

export default ImageEditor;
