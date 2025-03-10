// import React, { useEffect, useRef, useState } from "react";
// import TuiImageEditor from "tui-image-editor";

// import ColorPicker from "../color-picker";

// import { reduxStore } from "../../utils/redux-store.util";
// import { updateImage } from "../../store/actions";

// import ArrowIcon from "../../assets/icons/arrowIcon";
// import DrawIcon from "../../assets/icons/drawIcon";
// import LineIcon from "../../assets/icons/lineIcon";
// import RectangleIcon from "../../assets/icons/rectangleIcon";
// import RedoIcon from "../../assets/icons/redoIcon";
// import AddTextIcon from "../../assets/icons/textIcon";
// import UndoIcon from "../../assets/icons/undoIcon";
// import CircleIcon from "../../assets/icons/circleIcon";
// import BlurIcon from "../../assets/icons/blur-icon";
// import IconButton from "./icon-button";

// const ImageEditor: any = ({ base64Image, onEditImage }) => {
//   const rootEl = useRef<any>(null);
//   const imageEditorInst = useRef<any>(null);
//   const [isModified, setIsModified] = useState(false);
//   const [selectedTool, setSelectedTool] = useState(null);
//   const [showColorPicker, setShowColorPicker] = useState(false);
//   const [selectedColor, setSelectedColor] = useState("#E61B1B");

//   const includeUI = {
//     uiSize: {
//       width: "100%",
//       height: `${window.innerHeight - 260}px`,
//     },
//     submenu: false,
//   };

//   const selectionStyle = {
//     cornerSize: 4,
//     rotatingPointOffset: 20,
//   };

//   useEffect(() => {
//     if (base64Image) {
//       imageEditorInst.current = new TuiImageEditor(rootEl.current, {
//         includeUI: {
//           loadImage: {
//             path: base64Image,
//             name: "Sample Image",
//           },
//           ...includeUI,
//           menuBarPosition: "none",
//         },
//         cssMaxWidth: window.innerWidth - 250,
//         cssMaxHeight: window.innerHeight,
//         selectionStyle: selectionStyle,
//       });
//       imageEditorInst.current.on("change", () => setIsModified(true));
//       imageEditorInst.current.on("objectAdded", () => setIsModified(true));
//       imageEditorInst.current.on("objectRotated", () => setIsModified(true));
//       imageEditorInst.current.on("objectScaled", () => setIsModified(true));
//       imageEditorInst.current.on("objectModified", () => setIsModified(true));
//       imageEditorInst.current.on("objectMoved", () => setIsModified(true));
//       imageEditorInst.current.on("textChanged", () => setIsModified(true));
//       imageEditorInst.current.on("createdPath", () => setIsModified(true));
//     }

//     return () => {
//       if (imageEditorInst.current) {
//         imageEditorInst.current.destroy();
//       }
//     };
//   }, []);

//   useEffect(() => {
//     if (isModified) {
//       const resultImage = imageEditorInst.current.toDataURL();
//       onEditImage(resultImage);
//       setIsModified(false); // Reset isModified after saving
//     }
//   }, [isModified]);

// const getToolStyle = (tool) => {
//   return selectedTool === tool ? { backgroundColor: "#F3F3F3" } : {};
// };

//   const btnsList = [
//     {
//       name: "Draw",
//       icon: DrawIcon,
//       tooltipText: "Draw",

//       onClick: () => {
//         imageEditorInst.current?.discardSelection();
//         imageEditorInst.current.startDrawingMode("FREE_DRAWING", {
//           color: selectedColor,
//           width: 2,
//         });
//         imageEditorInst?.current?.changeCursor(DrawIcon);
//         setSelectedTool("Draw");
//       },
//     },
//     {
//       name: "Rectangle",
//       icon: RectangleIcon,
//       tooltipText: "Rectangle",
//       onClick: () => {
//         imageEditorInst?.current?.stopDrawingMode();
//         imageEditorInst.current?.discardSelection();
//         imageEditorInst.current.startDrawingMode("SHAPE");
//         imageEditorInst.current.setDrawingShape("rect", {
//           fill: "transparent",
//           stroke: selectedColor,
//           strokeWidth: 2,
//         });
//         setSelectedTool("Rectangle");
//       },
//     },
//     {
//       name: "Circle",
//       icon: CircleIcon,
//       tooltipText: "Circle",
//       onClick: () => {
//         imageEditorInst?.current?.stopDrawingMode();
//         imageEditorInst.current?.discardSelection();
//         imageEditorInst.current.startDrawingMode("SHAPE");
//         imageEditorInst.current.setDrawingShape("circle", {
//           fill: "transparent",
//           stroke: selectedColor,
//           strokeWidth: 2,
//         });
//         setSelectedTool("Circle");
//       },
//     },
//     {
//       name: "Arrow",
//       icon: ArrowIcon,
//       tooltipText: "Arrow",
//       onClick: () => {
//         imageEditorInst?.current?.stopDrawingMode();
//         imageEditorInst.current?.discardSelection();

//         imageEditorInst.current.startDrawingMode("LINE_DRAWING", {
//           width: 2,
//           color: selectedColor,
//           arrowType: {
//             tail: "chevron", // arrow
//           },
//         });
//         setSelectedTool("Arrow");
//       },
//     },
//     {
//       name: "Line",
//       icon: LineIcon,
//       tooltipText: "Line",
//       onClick: () => {
//         imageEditorInst?.current?.stopDrawingMode();
//         imageEditorInst.current?.discardSelection();
//         imageEditorInst.current.startDrawingMode("LINE_DRAWING", {
//           width: 2,
//           color: selectedColor,
//           arrowType: {
//             tail: "none",
//           },
//         });
//         setSelectedTool("Line");
//       },
//     },
//     {
//       name: "Text",
//       icon: AddTextIcon,
//       tooltipText: "Text",
//       onClick: () => {
//         imageEditorInst.current?.discardSelection();
//         imageEditorInst.current.addText("", {
//           styles: {
//             fill: selectedColor,
//             fontSize: 24,
//             fontWeight: "bold",
//           },
//         });
//         setSelectedTool("Text");
//       },
//     },
//     {
//       name: "Blur",
//       icon: BlurIcon,
//       tooltipText: "Blur",
//       onClick: () => {
//         imageEditorInst?.current?.stopDrawingMode();
//         imageEditorInst.current?.discardSelection();
//         imageEditorInst.current.startDrawingMode("SHAPE");
//         imageEditorInst.current.setDrawingShape("rect", {
//           fill: {
//             type: "filter",
//             filter: [{ blur: 0.3 }],
//           },
//           strokeWidth: 0,
//         });
//         setSelectedTool("Blur");
//       },
//     },
//     {
//       name: "Undo",
//       icon: UndoIcon,
//       tooltipText: "Undo",
//       style: {
//         cursor: imageEditorInst?.current?.isEmptyUndoStack()
//           ? "not-allowed"
//           : "pointer",
//       },
//       onClick: () => {
//         if (imageEditorInst?.current?.isEmptyUndoStack()) return;
//         imageEditorInst.current
//           .undo()
//           .then((img) => {
//             setIsModified(true);
//             setSelectedTool("Draw");
//           })
//           .catch((error) => {
//             console.error("Undo failed:", error);
//           });
//         setSelectedTool("Undo");
//       },
//     },
//     {
//       name: "Redo",
//       icon: RedoIcon,
//       tooltipText: "Redo",
//       onClick: () => {
//         imageEditorInst.current
//           .redo()
//           .then((img) => {
//             setIsModified(true);
//             setSelectedTool("Draw");
//           })
//           .catch((error) => {
//             console.error("Redo failed:", error);
//           });
//         setSelectedTool("Redo");
//       },
//     },
//   ];

//   return (
//     <div
//       style={{
//         display: "flex",
//         flexDirection: "column",
//         height: "100%",
//       }}
//     >
//       <div className={"imageWrapper"}>
//         <div className={"iconContainer"}>
//           <div
//             style={{
//               display: "flex",
//               alignItems: "center",
//             }}
//           >
// <svg
//   width="24"
//   height="24"
//   viewBox="0 0 24 24"
//   fill="none"
//   xmlns="http://www.w3.org/2000/svg"
//   style={{
//     cursor: "pointer",
//     border: `2px solid #676565`,
//     borderRadius: "50%",
//   }}
//   onClick={() => {
//     setShowColorPicker(!showColorPicker);
//     imageEditorInst?.current?.stopDrawingMode();
//     imageEditorInst.current?.discardSelection();
//   }}
// >
//   <circle cx="12" cy="12" r="12" fill={selectedColor} />
// </svg>
// <span
//   style={{
//     border: "1px solid rgb(214, 214, 214)",
//     height: "20px",
//     marginLeft: "10px",
//   }}
// />
//           </div>

//           {btnsList.map((btn) => (
//             <IconButton
//               key={btn.name}
//               onClick={btn.onClick}
//               Icon={btn.icon}
//               style={{ ...getToolStyle(btn.name), ...btn.style }}
//               tooltip={btn.tooltipText}
//             />
//           ))}
// {showColorPicker && (
//   <ColorPicker
//     selectedColor={selectedColor}
//     onClick={(clr) => {
//       setSelectedColor(clr);
//       setShowColorPicker(false);
//     }}
//   />
// )}
//         </div>{" "}
//       </div>
//       <div id="crosscheck-image-editor" className="crosscheck-image-editor">
//         <div ref={rootEl} />
//       </div>
//     </div>
//   );
// };

// export default ImageEditor;

import React, { useEffect, useRef, useState } from "react";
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
import { base64ToUrl } from "../../background/services/checks/helpers";
import { reduxStore } from "../../utils/redux-store.util";
import SelectIcon from "../../assets/icons/select-icon";

const {
  Canvas,
  util,
  Rect,
  Circle,
  Line,
  Triangle,
  Group,
  IText,
  Image: FabricImage,
  PencilBrush,
} = fabric;

const ImageEditor = ({ base64Image }) => {
  const canvasRef = useRef(null);
  const fabricCanvas = useRef(null);
  const [selectedColor, setSelectedColor] = useState("#E61B1B");
  const [showColorPicker, setShowColorPicker] = useState(false);
  const blurredCanvas = useRef(null);
  const [blurImg, setBlurImg] = useState(null);
  const startDrawingCircle = useRef(false);
  const circleRef = useRef(null);
  const startDrawingLine = useRef(false);
  const lineRef = useRef(null);
  const startDrawing = useRef(false);
  const rectRef = useRef(null);
  const startDrawingArrow = useRef(false);
  const arrowRef = useRef(null);
  const arrowHeadRef = useRef(null);
  const [selectedTool, setSelectedTool] = useState(null);

  const makeImg = async (base64Image) => {
    if (!base64Image) return;

    const imgElement = new Image();
    imgElement.src = base64Image;
    imgElement.crossOrigin = "anonymous"; // Needed for some images

    imgElement.onload = () => {
      const fabricImg = new fabric.Image(imgElement, {
        left: 0,
        top: 0,
        scaleX: fabricCanvas.current.width / imgElement.width,
        scaleY: fabricCanvas.current.height / imgElement.height,
        selectable: false,
        evented: false,
        hasControls: false,
      });

      copyCanvas();
      fabricCanvas.current.add(fabricImg);
      fabricCanvas.current.centerObject(fabricImg);
      fabricCanvas.current.setActiveObject(fabricImg);
      fabricCanvas.current.renderAll();
    };
  };
  console.log("fabricCanvas.current: ", fabricCanvas?.current);

  useEffect(() => {
    if (!canvasRef.current) return;
    fabricCanvas.current = new Canvas(canvasRef.current, {
      selection: true,
    });

    makeImg(base64Image);

    return () => {
      fabricCanvas.current.dispose();
    };
  }, [base64Image]);

  const getToolStyle = (tool) => {
    return selectedTool === tool ? { backgroundColor: "#d9d9d9" } : {};
  };

  function toggleDrawing() {
    const brush = new PencilBrush(fabricCanvas.current);
    brush.color = "black";
    brush.width = 5;
    fabricCanvas.current.freeDrawingBrush = brush;
    fabricCanvas.current.freeDrawingBrush.color = selectedColor; // Default color
    fabricCanvas.current.freeDrawingBrush.width = 5; // Brush thickness
    fabricCanvas.current.isDrawingMode = true;
  }

  const copyCanvas = () => {
    const copiedCanvas = fabricCanvas.current.toCanvasElement();
    const blurredImage = new fabric.Image(copiedCanvas);

    const filter = new fabric.Image.filters.Blur({ blur: 0.2 });
    blurredImage.filters.push(filter);
    blurredImage.applyFilters();

    blurredCanvas.current = new fabric.Canvas(copiedCanvas);
    blurredCanvas.current.setDimensions({
      width: fabricCanvas.current.getWidth() * 2,
      height: fabricCanvas.current.getHeight() * 2,
    });

    blurredCanvas.current.add(blurredImage);
    blurredCanvas.current.renderAll();
  };

  const onMouseUp = () => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");
    setSelectedTool("Select");
    fabricCanvas.current.selection = true;
    fabricCanvas.current.defaultCursor = "default";
    fabricCanvas.current.hoverCursor = "default";
  };

  // Draw
  const enableDrawMode = () => {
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

      rect.set({
        width: pointer.x - rect.left,
        height: pointer.y - rect.top,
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
      if (circleRef.current) circleRef.current.set({ selectable: true });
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
      fabricCanvas.current.defaultCursor = "default";
      fabricCanvas.current.hoverCursor = "default";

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

      const text = new fabric.IText("Type here...", {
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
  };

  const enableBlurMode = () => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");

    let rect;

    fabricCanvas.current.on("mouse:down", (event) => {
      const pointer = fabricCanvas.current.getPointer(event.e);
      rect = new fabric.Rect({
        left: pointer.x,
        top: pointer.y,
        width: 0,
        height: 0,
        fill: "rgba(255,255,255,0.5)", // Temporary overlay
        stroke: "black",
        strokeWidth: 1,
        selectable: false,
      });

      fabricCanvas.current.add(rect);
    });

    fabricCanvas.current.on("mouse:move", (event) => {
      if (!rect) return;

      const pointer = fabricCanvas.current.getPointer(event.e);
      rect.set({
        width: pointer.x - rect.left,
        height: pointer.y - rect.top,
      });

      fabricCanvas.current.renderAll();
    });

    fabricCanvas.current.on("mouse:up", () => {
      if (!rect) return;

      const { left, top, width, height } = rect;

      const croppedCanvas = document.createElement("canvas");
      croppedCanvas.width = width;
      croppedCanvas.height = height;
      const ctx = croppedCanvas.getContext("2d");

      ctx.drawImage(
        fabricCanvas.current.toCanvasElement(),
        left,
        top,
        width,
        height,
        0,
        0,
        width,
        height
      );

      const imgDataUrl = croppedCanvas.toDataURL();
      fabric.Image.fromURL(imgDataUrl, (img) => {
        img.set({
          left,
          top,
          width,
          height,
          objectCaching: false,
        });

        const blurFilter = new fabric.Image.filters.Blur({ blur: 0.2 });
        img.filters.push(blurFilter);
        img.applyFilters();

        fabricCanvas.current.add(img);
        fabricCanvas.current.remove(rect);
        fabricCanvas.current.renderAll();
      });

      onMouseUp();
      rect = null;
    });
  };
  const enableBlurDrawMode = () => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");

    let blurRect = null;

    fabricCanvas.current.on("mouse:down", (event) => {
      const pointer = fabricCanvas.current.getPointer(event.e);
      blurRect = new fabric.Rect({
        left: pointer.x,
        top: pointer.y,
        width: 0,
        height: 0,
        fill: "rgba(255,255,255,0.3)", // Transparent overlay
        stroke: "black",
        strokeWidth: 1,
        selectable: true,
      });

      fabricCanvas.current.add(blurRect);
    });

    fabricCanvas.current.on("mouse:move", (event) => {
      if (!blurRect) return;

      const pointer = fabricCanvas.current.getPointer(event.e);
      blurRect.set({
        width: Math.abs(pointer.x - blurRect.left),
        height: Math.abs(pointer.y - blurRect.top),
      });

      fabricCanvas.current.renderAll();
    });

    fabricCanvas.current.on("mouse:up", () => {
      if (!blurRect) return;

      const { left, top, width, height } = blurRect;

      // Create a dynamic blur effect
      const blurFilter = new fabric.Image.filters.Blur({ blur: 0.2 });

      fabric.Image.fromURL(fabricCanvas.current.toDataURL(), (img) => {
        img.set({
          left,
          top,
          width,
          height,
          selectable: true, // Now it's movable
          objectCaching: false,
        });

        img.filters.push(blurFilter);
        img.applyFilters();

        fabricCanvas.current.add(img);
        fabricCanvas.current.remove(blurRect); // Remove temp rectangle
        fabricCanvas.current.renderAll();
      });

      blurRect = null;
    });
  };

  const redo = () => {
    fabricCanvas.current.redo && fabricCanvas.current.redo();
  };

  function handleKeyDown(e) {
    console.log("e.key", e.key);
    if (e.key === "Delete" || e.key === "Backspace") {
      const activeObjects = fabricCanvas.current.getActiveObjects();
      if (!activeObjects.length) return;

      activeObjects.forEach((obj) => fabricCanvas.current.remove(obj));

      fabricCanvas.current.discardActiveObject().renderAll(); // Fix issue
    }
  }

  function enableSelect() {
    fabricCanvas.current.selection = true;
    // fabricCanvas.current.defaultCursor = "default";
    // fabricCanvas.current.hoverCursor = "default";
    // selectedTool.current.selectedTool = "Select";
  }

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toolsList = [
    {
      name: "Draw",
      icon: DrawIcon,
      tooltipText: "Draw",
      onClick: toggleDrawing,
    },
    {
      name: "Rectangle",
      icon: RectangleIcon,
      tooltipText: "Rectangle",
      onClick: enableDrawMode,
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
      // onClick: enableBlurDrawMode,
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

  return (
    <div style={{ position: "relative", padding: "25px" }}>
      <div
        className="iconContainer"
        style={{
          display: "flex",
          flexDirection: "row",
          background: "white",
          padding: "7px",
          borderRadius: "10px",
          boxShadow: "rgba(0, 0, 0, 0.1) 0px 2px 12px",
          width: "fit-content",
          margin: "auto",
          marginBottom: "15px",
          gap: "4px",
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
            onClick={() => {
              setSelectedTool(tool.name);
              if (tool.name !== "Draw") {
                fabricCanvas.current.isDrawingMode = false;
              }
              tool.onClick();
              const resultImage = fabricCanvas.current.toDataURL();
              reduxStore.dispatch({
                type: "updateImage",
                payload: resultImage,
              });
              if (tool.name !== "Select") {
                fabricCanvas.current.selection = false; // Disable selection globally
              } else {
                fabricCanvas.current.selection = true;
                setSelectedTool("Select");
              }
              console.log("tool.name: ", tool.name);
            }}
            Icon={tool.icon}
            style={{ ...getToolStyle(tool.name) }}
            tooltip={tool.tooltipText}
          />
        ))}

        {showColorPicker && (
          <ColorPicker
            selectedColor={selectedColor}
            onClick={(clr) => {
              setSelectedColor(clr);
              setShowColorPicker(false);
            }}
          />
        )}
      </div>
      <canvas
        ref={canvasRef}
        width={1100}
        height={600}
        style={{
          width: "100%",
          height: "auto",
          border: "1px solid #808080",
        }}
      />
    </div>
  );
};

export default ImageEditor;
