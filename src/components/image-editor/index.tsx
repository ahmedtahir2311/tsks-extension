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

//   const getToolStyle = (tool) => {
//     return selectedTool === tool ? { backgroundColor: "#F3F3F3" } : {};
//   };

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
//             <svg
//               width="24"
//               height="24"
//               viewBox="0 0 24 24"
//               fill="none"
//               xmlns="http://www.w3.org/2000/svg"
//               style={{
//                 cursor: "pointer",
//                 border: `2px solid #676565`,
//                 borderRadius: "50%",
//               }}
//               onClick={() => {
//                 setShowColorPicker(!showColorPicker);
//                 imageEditorInst?.current?.stopDrawingMode();
//                 imageEditorInst.current?.discardSelection();
//               }}
//             >
//               <circle cx="12" cy="12" r="12" fill={selectedColor} />
//             </svg>
//             <span
//               style={{
//                 border: "1px solid rgb(214, 214, 214)",
//                 height: "20px",
//                 marginLeft: "10px",
//               }}
//             />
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
//           {showColorPicker && (
//             <ColorPicker
//               selectedColor={selectedColor}
//               onClick={(clr) => {
//                 setSelectedColor(clr);
//                 setShowColorPicker(false);
//               }}
//             />
//           )}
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
import {
  Canvas,
  util,
  Rect,
  Circle,
  Line,
  Triangle,
  Group,
  IText,
  FabricImage,
  Image,
} from "fabric";
import Blur from "fabric/dist/src/filters/Blur";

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

const ImageEditor = ({ base64Image, onEditImage }) => {
  const canvasRef = useRef(null);
  const fabricCanvas = useRef(null);
  const [selectedTool, setSelectedTool] = useState(null);
  const [selectedColor, setSelectedColor] = useState("#E61B1B");
  const [showColorPicker, setShowColorPicker] = useState(false);

  useEffect(() => {
    fabricCanvas.current = new Canvas(canvasRef.current, {
      selection: true,
    });

    Image.fromURL(base64Image, (img) => {
      img.set({ selectable: false, evented: false });
      fabricCanvas.current.setBackgroundImage(
        img,
        fabricCanvas.current.renderAll.bind(fabricCanvas.current)
      );
      fabricCanvas.current.add(img);
      // fabricCanvas.current.add(img);
      fabricCanvas.current.centerObject(img);
      fabricCanvas.current.setActiveObject(img);
    });

    return () => {
      fabricCanvas.current.dispose();
    };
  }, [base64Image]);
  const addRectangle = () => {
    const rect = new Rect({
      left: 100,
      top: 100,
      fill: "transparent",
      stroke: selectedColor,
      strokeWidth: 2,
      width: 100,
      height: 100,
    });
    fabricCanvas.current.add(rect).setActiveObject(rect);
  };

  const addCircle = () => {
    const circle = new Circle({
      left: 150,
      top: 150,
      fill: "transparent",
      stroke: selectedColor,
      strokeWidth: 2,
      radius: 50,
    });
    fabricCanvas.current.add(circle).setActiveObject(circle);
  };

  const addLine = () => {
    const line = new Line([50, 50, 200, 200], {
      stroke: selectedColor,
      strokeWidth: 2,
    });
    fabricCanvas.current.add(line).setActiveObject(line);
  };

  const addArrow = () => {
    const line = new Line([100, 100, 200, 200], {
      stroke: selectedColor,
      strokeWidth: 2,
    });
    const triangle = new Triangle({
      left: 200,
      top: 200,
      width: 10,
      height: 10,
      fill: selectedColor,
      angle: 45,
    });
    const group = new Group([line, triangle]);
    fabricCanvas.current.add(group).setActiveObject(group);
  };

  const addText = () => {
    const text = new IText("Text", {
      left: 200,
      top: 200,
      fill: selectedColor,
      fontSize: 24,
      fontWeight: "bold",
    });
    fabricCanvas.current.add(text).setActiveObject(text);
  };

  const applyBlur = () => {
    const activeObject = fabricCanvas.current.getActiveObject();
    if (activeObject) {
      // activeObject.filters.push(new Blur({ blur: 0.1 }));
      activeObject.applyFilters();
      fabricCanvas.current.renderAll();
    }
    onEditImage();
  };

  const undo = () => {
    fabricCanvas.current.undo && fabricCanvas.current.undo();
  };

  const redo = () => {
    fabricCanvas.current.redo && fabricCanvas.current.redo();
  };

  // useEffect(() => {
  //   const canvas = new Canvas("canvas");

  //   util.loadImage(base64Image).then((img) => {
  //     console.log('img: ', img);
  //     const fabricImg = new FabricImage(img);
  //     const newImg = new Image(img)
  //     console.log('fabricImg: ', fabricImg);
  //     canvas.add(newImg);
  //     // canvas.add(newImg);
  //     canvas.centerObject(newImg);
  //     canvas.setActiveObject(newImg);
  //     canvas.setWidth(800);

  //   });

  //   const handleModified = () => {
  //     const dataUrl = canvas.toDataURL();
  //     onEditImage(dataUrl);
  //   };

  //   canvas.on("object:modified", handleModified);

  //   return () => {
  //     canvas.off("object:modified", handleModified);
  //     canvas.dispose();
  //   };
  // }, [base64Image]);
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div
        className="iconContainer"
        style={{ display: "flex", flexDirection: "row" }}
      >
        <IconButton
          onClick={addRectangle}
          Icon={RectangleIcon}
          tooltip="Rectangle"
        />
        <IconButton onClick={addCircle} Icon={CircleIcon} tooltip="Circle" />
        <IconButton onClick={addLine} Icon={LineIcon} tooltip="Line" />
        <IconButton onClick={addArrow} Icon={ArrowIcon} tooltip="Arrow" />
        <IconButton onClick={addText} Icon={AddTextIcon} tooltip="Text" />
        <IconButton onClick={applyBlur} Icon={BlurIcon} tooltip="Blur" />
        <IconButton onClick={undo} Icon={UndoIcon} tooltip="Undo" />
        <IconButton onClick={redo} Icon={RedoIcon} tooltip="Redo" />
      </div>
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        style={{ border: "1px solid #ccc" }}
      />
    </div>
  );
};

export default ImageEditor;
