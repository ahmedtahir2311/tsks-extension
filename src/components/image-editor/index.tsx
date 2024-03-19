import React, { useEffect, useRef, useState } from "react";
import TuiImageEditor from "tui-image-editor";
import "tui-image-editor/dist/tui-image-editor.css";
import "tui-color-picker/dist/tui-color-picker.css";
import { CirclePicker } from 'react-color'
import "./imageEditor.css";
import ArrowIcon from "../../assets/icons/arrowIcon";
// import CircleIcon from "../../assets/icons/circleIcon";
import DrawIcon from "../../assets/icons/drawIcon";
import LineIcon from "../../assets/icons/lineIcon";
import RectangleIcon from "../../assets/icons/rectangleIcon";
import RedoIcon from "../../assets/icons/redoIcon";
import AddTextIcon from "../../assets/icons/textIcon";
import UndoIcon from "../../assets/icons/undoIcon";
import CropIcon from "../../assets/icons/cropIcon";
const ImageEditor = ({ base64Image, onSave }) => {
  const rootEl = useRef<any>(null);
  const imageEditorInst = useRef<any>(null);
  const [isModified, setIsModified] = useState(false);
  const [selectedTool, setSelectedTool] = useState(null);
  // const [showColorPicker, setShowColorPicker] = useState<boolean>(true)
  // const [color, setColor] = useState<string>("#000"); // Initial color is white
  // const handleColorChange = (newColor: any) => {
  //   setColor(newColor.hex); // Update color state when color changes
  // };

  const includeUI = {
    uiSize: {
      width: "100%",
      height: "500px",
    },
    // menu: ['crop'],
    // initMenu: "crop",
    menuBarPosition: "bottom",
  };

  const cssMaxWidth = 700;
  const cssMaxHeight = 500;
  const selectionStyle = {
    cornerSize: 20,
    rotatingPointOffset: 70,
    color: 'green'
  };

  useEffect(() => {
    if (base64Image) {
      imageEditorInst.current = new TuiImageEditor(rootEl.current, {
        includeUI: {
          loadImage: {
            path: base64Image,
            name: "Sample Image",
          },
          ...includeUI,
        },
        cssMaxWidth: cssMaxWidth,
        cssMaxHeight: cssMaxHeight,
        selectionStyle: selectionStyle,
      });
      imageEditorInst.current.on("change", () => setIsModified(true));
      imageEditorInst.current.on("objectAdded", () => setIsModified(true));

    }

    return () => {
      if (imageEditorInst.current) {
        imageEditorInst.current.destroy();
      }
    };
  }, [base64Image]);
  useEffect(() => {
    if (isModified) {
      const resultImage = imageEditorInst.current.toDataURL();
      onSave(resultImage);
      setIsModified(false); // Reset isModified after saving
    }
  }, [isModified, onSave]);

  // const handleAlterColorPIcker = () => {
  //   setShowColorPicker(!showColorPicker)
  //   setSelectedTool(null)
  // }
  const handleToolClick = (tool) => {
    setSelectedTool(tool);
    // handleAlterColorPIcker() // Close color picker when any tool is selected
  };

  const getToolStyle = (tool) => {
    return selectedTool === tool ? { backgroundColor: "#F3F3F3" } : {};
  };

  return (
    <div style={{ position: "relative", flex: 1 }}>
      <div ref={rootEl} />;
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "absolute",
          top: "0",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-evenly",
            alignItems: "center",
            maxWidth: "450px",
            width: "100%",
            boxShadow: "0px 4px 4px 0px #00000040",
            borderRadius: "10px",
            padding: "10px, 20px, 10px, 20px",
            position: "relative",
          }}
        >
          {/* <div
            style={{
              height: '30px',
              width: '30px',
              background: `${color}`,
              borderRadius: '50%',
              cursor: 'pointer',
              border: '1px solid red',
              zIndex: '999'
            }}
            onClick={handleAlterColorPIcker}
          />

          {showColorPicker && selectedTool === null && (
            <div style={{
              position: 'absolute',
              zIndex: '999',
              left: 0,
              top: 0,
              transform: 'translate(0, 50%)'
            }}>
              <CirclePicker color={color} onChange={handleColorChange} />
            </div>
          )} */}

          <div
            className="IconElemet"
            style={getToolStyle("draw")}
            onClick={() => {
              imageEditorInst.current?.discardSelection();
              imageEditorInst.current.startDrawingMode("FREE_DRAWING",
                // { color: `${color}` }
              );
              handleToolClick("draw")
            }}
          >
            <DrawIcon />
          </div>

          <div
            className="IconElemet"
            style={getToolStyle("rectangle")}
            onClick={() => {
              imageEditorInst?.current?.stopDrawingMode();
              imageEditorInst.current?.discardSelection();
              imageEditorInst?.current
                ?.addShape("rect", {
                  fill: "transparent",
                  // stroke: `${color}`,
                  strokeWidth: 8,
                  height: 200,
                  width: 200,
                  isRegular: false,
                })
                .then((objectProps) => {
                  console.log(objectProps.id);
                })
                .catch((e) => console.log(e));
              handleToolClick("rectangle")
            }
            }
          >
            <RectangleIcon />
          </div>

          <div
            className="IconElemet"
            style={getToolStyle("arrow")}
            onClick={() => {
              imageEditorInst?.current?.stopDrawingMode();
              imageEditorInst.current?.discardSelection();

              imageEditorInst.current.startDrawingMode("LINE_DRAWING", {
                width: 10,
                arrowType: {
                  tail: "chevron", // arrow
                  // color: `${color}`
                },
              });
              handleToolClick("arrow")
            }}
          >
            <ArrowIcon />
          </div>

          <div
            className="IconElemet"
            style={getToolStyle("line")}
            onClick={() => {
              imageEditorInst?.current?.stopDrawingMode();
              imageEditorInst.current?.discardSelection();
              imageEditorInst.current.startDrawingMode("LINE_DRAWING", {
                width: 20,
                arrowType: {
                  tail: "none",
                  color: `red`
                },
              });
              handleToolClick("line")
            }}
          >
            <LineIcon />
          </div>

          <div
            className="IconElemet"
            style={getToolStyle("text")}
            onClick={() => {
              imageEditorInst.current?.discardSelection();
              imageEditorInst.current
                .addText("init text", {
                  styles: {
                    // fill: `${color}`,
                    fontSize: 120,
                    fontWeight: "bold",
                  },
                  position: {
                    x: 300,
                    y: 300,
                  },
                })
                .then((objectProps) => {
                  console.log(objectProps.id);
                });
              handleToolClick("text")
            }}
          >
            <AddTextIcon />
          </div>

          <div
            className="IconElemet custom_crop_icon"
            style={{ zIndex: 0 }}
          >
            <CropIcon />
          </div>

          <div
            className="IconElemet"
            onClick={() => {
              imageEditorInst.current
                .undo()
                .then()
                .catch((error) => {
                  console.error("Undo failed:", error);
                });
              () => setIsModified(true)
            }}
          >
            <UndoIcon />
          </div>

          <div
            className="IconElemet"
            onClick={() => {
              imageEditorInst.current
                .redo()
                .then()
                .catch((error) => {
                  console.log("Redo failed:", error);
                });
              setIsModified(true)
            }}
          >
            <RedoIcon />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
