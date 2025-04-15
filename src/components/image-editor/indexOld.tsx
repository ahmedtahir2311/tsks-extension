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