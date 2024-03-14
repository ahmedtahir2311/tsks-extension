import React, { useEffect, useRef, useState } from "react";
import TuiImageEditor from "tui-image-editor";
import "tui-image-editor/dist/tui-image-editor.css";
import "tui-color-picker/dist/tui-color-picker.css";
// import { CirclePicker } from 'react-color'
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
      console.log('herer')
      const resultImage = imageEditorInst.current.toDataURL();
      onSave(resultImage);
      setIsModified(false); // Reset isModified after saving
    }
  }, [isModified, onSave]);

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

          <div
            className="IconElemet"
            onClick={() => {
              imageEditorInst.current?.discardSelection();
              imageEditorInst.current.startDrawingMode("FREE_DRAWING", {
                color: "#000",
              });
            }}
          >
            <DrawIcon />
          </div>

          <div
            className="IconElemet"
            onClick={() => {
              imageEditorInst?.current?.stopDrawingMode();
              imageEditorInst.current?.discardSelection();
              imageEditorInst?.current
                ?.addShape("rect", {
                  fill: "transparent",
                  stroke: "#000",
                  strokeWidth: 8,
                  height: 200,
                  width: 200,
                  isRegular: false,
                })
                .then((objectProps) => {
                  console.log(objectProps.id);
                })
                .catch((e) => console.log(e));
            }}
          >
            <RectangleIcon />
          </div>

          <div
            className="IconElemet"
            onClick={() => {
              imageEditorInst?.current?.stopDrawingMode();
              imageEditorInst.current?.discardSelection();

              imageEditorInst.current.startDrawingMode("LINE_DRAWING", {
                width: 10,
                color: "red",
                arrowType: {
                  tail: "chevron", // arrow
                },
              });
            }}
          >
            <ArrowIcon />
          </div>

          <div
            className="IconElemet"
            onClick={() => {
              imageEditorInst?.current?.stopDrawingMode();
              imageEditorInst.current?.discardSelection();
              imageEditorInst.current.startDrawingMode("LINE_DRAWING", {
                width: 10,
                color: "#fefefe",

                arrowType: {
                  tail: "none",
                },
              });
            }}
          >
            <LineIcon />
          </div>

          <div
            className="IconElemet"
            onClick={() => {
              imageEditorInst.current?.discardSelection();
              imageEditorInst.current
                .addText("init text", {
                  styles: {
                    fill: "#000",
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
            }}
          >
            <AddTextIcon />
          </div>

          <div className="IconElemet custom_crop_icon" style={{ zIndex: 0 }}>
            <CropIcon />
          </div>

          <div
            className="IconElemet"
            onClick={() => {
              imageEditorInst.current
                .undo()
                .then(() => setIsModified(true) )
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
                .then(() =>  setIsModified(true))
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
