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

const ImageEditor = ({ base64Image, onEditImage }) => {
  const canvasRef = useRef(null);
  const fabricCanvas = useRef(null);
  const [selectedTool, setSelectedTool] = useState(null);
  const [selectedColor, setSelectedColor] = useState("#E61B1B");
  const [showColorPicker, setShowColorPicker] = useState(false);
  const historyUndo = useRef([]);
  const historyRedo = useRef([]);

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
      });

      fabricCanvas.current.add(fabricImg);
      fabricCanvas.current.centerObject(fabricImg);
      fabricCanvas.current.setActiveObject(fabricImg);
      fabricCanvas.current.renderAll();
    };
  };

  // const makeImg = async (base64Image) => {
  //   // const url1 =
  //   //   base64ToUrl(base64Image) || "http://fabricjs.com/assets/pug_small.jpg";
  //   const url1 = "http://fabricjs.com/assets/pug_small.jpg";
  //   console.log("url1: ", url1);
  //   console.log("typeof url: ", typeof url1);
  //   console.log('url.split("blob:"): ', url1.split("blob:"));
  //   const url = url1.startsWith("blob:")
  //     ? url1.split("blob:")[1]
  //     : url1.split("blob:")[0];
  //   console.log("url: ", url);

  //   let imgEle = document.createElement("img");
  //   imgEle.src = url;

  //   // const img = await FabricImage.fromURL(url.split("blob:")[0], {
  //   //   crossOrigin: "anonymous",
  //   // });
  //   const canvasWidth = fabricCanvas.current.width;
  //   const canvasHeight = fabricCanvas.current.height;
  //   const img = await FabricImage.fromURL(url, (img) => {
  //     console.log("imwowg: ", img);
  //     if (!img) return;
  //     img.set({
  //       left: 0,
  //       top: 0,
  //       // width: 150, height: 150,

  //       scaleX: canvasWidth / img.width, // Scale to fit width
  //       scaleY: canvasHeight / img.height, // Scale to fit height
  //     });
  //     fabricCanvas.current.add(img);
  //     fabricCanvas.current.centerObject(img);
  //     fabricCanvas.current.setActiveObject(img);

  //     fabricCanvas.current.renderAll();
  //   });
  //   // const img = new FabricImage(imgEle);
  //   console.log("img: ", img);

  //   // const canvasWidth = fabricCanvas.current.width;
  //   // const canvasHeight = fabricCanvas.current.height;
  //   // var img1 = img?.set({
  //   //   left: 0,
  //   //   top: 0,
  //   //   scaleX: canvasWidth / img.width, // Scale to fit width
  //   //   scaleY: canvasHeight / img.height, // Scale to fit height
  //   //   selectable: false,
  //   //   evented: false,
  //   //   hasControls: false,
  //   // });
  //   // console.log("img1: ", img1);
  //   // fabricCanvas.current.add(img1);
  //   // fabricCanvas.current.centerObject(img1);
  //   // fabricCanvas.current.setActiveObject(img1);
  // };
  useEffect(() => {
    if (!canvasRef.current) return;
    fabricCanvas.current = new Canvas(canvasRef.current, {
      selection: true,
    });

    const saveState = () => {
      historyUndo?.current?.push(JSON.stringify(fabricCanvas.current));
      historyRedo.current = []; // Clear redo history
    };

    fabricCanvas.current.on("object:added", saveState);
    fabricCanvas.current.on("object:modified", saveState);
    fabricCanvas.current.on("object:removed", saveState);
    makeImg(base64Image);

    return () => {
      fabricCanvas.current.dispose();
    };
  }, [base64Image]);

  function toggleDrawing() {
    const brush = new PencilBrush(fabricCanvas.current);
    brush.color = "black";
    brush.width = 5;
    fabricCanvas.current.freeDrawingBrush = brush;
    fabricCanvas.current.freeDrawingBrush.color = selectedColor; // Default color
    fabricCanvas.current.freeDrawingBrush.width = 5; // Brush thickness
    fabricCanvas.current.isDrawingMode = !fabricCanvas.current.isDrawingMode;
  }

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
      angle: 90,
    });
    const group = new Group([line, triangle]);
    fabricCanvas.current.add(group).setActiveObject(group);
  };

  const addText = () => {
    const text = new IText("Text", {
      left: 200,
      top: 200,
      fill: selectedColor,
      fontSize: 22,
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
    // fabricCanvas.current.undo &&
    fabricCanvas.current.undo();
  };

  const redo = () => {
    // fabricCanvas.current.redo &&
    fabricCanvas.current.redo();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div
        className="iconContainer"
        style={{ display: "flex", flexDirection: "row" }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            cursor: "pointer",
            border: `2px solid #676565`,
            borderRadius: "50%",
          }}
          onClick={() => {
            setShowColorPicker(!showColorPicker);
          }}
        >
          <circle cx="12" cy="12" r="12" fill={selectedColor} />
        </svg>
        <span
          style={{
            border: "1px solid rgb(214, 214, 214)",
            height: "20px",
            marginLeft: "10px",
          }}
        />
        <IconButton onClick={toggleDrawing} Icon={DrawIcon} tooltip="Draw" />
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
        height={800}
        style={{ border: "1px solid #ccc" }}
      />
    </div>
  );
};

export default ImageEditor;
