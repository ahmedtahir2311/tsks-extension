import React, { useEffect, useRef, useState } from "react";
import TuiImageEditor from "tui-image-editor";
import "tui-image-editor/dist/tui-image-editor.css";
import "tui-color-picker/dist/tui-color-picker.css";
import { CirclePicker } from 'react-color'
import './imageEditor.css'
import ArrowIcon from "../../assets/icons/arrowIcon";
import CircleIcon from "../../assets/icons/circleIcon";
import DrawIcon from "../../assets/icons/drawIcon";
import LineIcon from "../../assets/icons/lineIcon";
import RectangleIcon from "../../assets/icons/rectangleIcon";
import RedoIcon from "../../assets/icons/redoIcon";
import AddTextIcon from "../../assets/icons/textIcon";
import UndoIcon from "../../assets/icons/undoIcon";
import CropIcon from "../../assets/icons/cropIcon";

const ImageEditor = ({ base64Image }) => {
    const rootEl = useRef<any>(null);
    const imageEditorInst = useRef<any>(null);
    const [pickedColor, setPickedColor] = useState("")
    const [showColorPicker, setShowColorPicker] = useState(false);

    const includeUI = {
        uiSize: {
            width: "700px",
            height: "500px"
        },
        // menu: ['crop'],
        // initMenu: "crop",
        menuBarPosition: "bottom"
    };


    const cssMaxWidth = 700;
    const cssMaxHeight = 500;
    const selectionStyle = {
        cornerSize: 20,
        rotatingPointOffset: 70
    };

    useEffect(() => {
        if (base64Image) {
            imageEditorInst.current = new TuiImageEditor(rootEl?.current as any, {
                includeUI: {
                    loadImage: {
                        path: base64Image,
                        name: "Sample Image"
                    },
                    ...includeUI
                },
                cssMaxWidth: cssMaxWidth,
                cssMaxHeight: cssMaxHeight,
                selectionStyle: selectionStyle
            });
        }

        return () => {
            if (imageEditorInst?.current) {
                imageEditorInst?.current.destroy();
            }
        };
    }, [base64Image]);
    

    const handleToggleColorPicker = () => {
        setShowColorPicker(prevState => !prevState);
    };

    const handleChangeComplete = (color) => {
        setPickedColor(color.hex);
        setShowColorPicker(false);
    };

    return <div style={{ position: 'relative' }}>

        <div ref={rootEl} />;
        <div style={{
            display: 'flex',
            justifyContent: "center",
            alignItems: 'center',
            position: 'absolute',
            top: '0',
            width: '100%'
        }}>

            <div style={{ display: 'flex', justifyContent: "space-evenly", alignItems: 'center', maxWidth: '450px', width: '100%', boxShadow: "0px 4px 4px 0px #00000040", borderRadius: '10px', padding: '10px, 20px, 10px, 20px' }}>
                <button className="pick_color_button" onClick={handleToggleColorPicker} style={{ backgroundColor: pickedColor ? pickedColor : '' }} />
                <div style={{ position: 'relative' }}>
                    {showColorPicker &&
                        <div style={{ position: 'absolute', top: '100%', left: '-35px', marginTop: 30, zIndex:'999' }}>
                            <CirclePicker onChangeComplete={handleChangeComplete} />
                        </div>
                    }
                </div>

                <div className="IconElemet" onClick={() => {
                    imageEditorInst.current?.discardSelection()
                    imageEditorInst.current.startDrawingMode('FREE_DRAWING', {
                        color: pickedColor ? `${pickedColor} ` : '#000',
                    });

                }}>
                    <DrawIcon />
                </div>

                <div className="IconElemet" onClick={() => {
                    imageEditorInst?.current?.stopDrawingMode()
                    imageEditorInst.current?.discardSelection()
                    imageEditorInst?.current?.addShape('rect', {
                        fill: 'transparent',
                        stroke: pickedColor ? `${pickedColor} ` : '#000',
                        strokeWidth: 8,
                        height: 200,
                        width: 200,
                        isRegular: false
                    }).then(objectProps => {
                        console.log(objectProps.id);
                    }).catch((e) => console.log(e));
                }}
                >
                    <RectangleIcon />
                </div>

                <div className="IconElemet" onClick={() => {
                    imageEditorInst?.current?.stopDrawingMode()
                    imageEditorInst?.current?.discardSelection()
                    imageEditorInst?.current?.addShape('circle', {
                        fill: 'transparent',
                        stroke: pickedColor ? `${pickedColor} ` : '#000',
                        strokeWidth: 8,
                        rx: 200,
                        ry: 200,
                        isRegular: false
                    }).then(objectProps => {
                        console.log(objectProps.id);
                    }).catch((e) => console.log(e));
                }}><CircleIcon /></div>


                <div className="IconElemet" onClick={() => {
                    imageEditorInst?.current?.stopDrawingMode()
                    imageEditorInst.current?.discardSelection()

                    imageEditorInst.current.startDrawingMode('LINE_DRAWING', {
                        width: 10,
                        color: pickedColor ? `${pickedColor} ` : 'red',
                        arrowType: {
                            tail: 'chevron' // arrow
                        }
                    })
                }}
                >
                    <ArrowIcon />
                </div>

                <div className="IconElemet" onClick={() => {
                    imageEditorInst?.current?.stopDrawingMode()
                    imageEditorInst.current?.discardSelection()
                    imageEditorInst.current.startDrawingMode('LINE_DRAWING', {
                        width: 10,
                        color: pickedColor ? `${pickedColor} ` : '#fefefe',
                        
                        arrowType: {
                            tail: 'none'
                        }
                    })
                }}
                >
                    <LineIcon />
                </div>

                <div className="IconElemet" onClick={() => {
                    imageEditorInst.current?.discardSelection()
                    imageEditorInst.current.addText('init text', {
                        styles: {
                            fill: pickedColor ? `${pickedColor} ` : '#000',
                            fontSize: 120,
                            fontWeight: 'bold'
                        },
                        position: {
                            x: 300,
                            y: 300
                        }
                    }).then(objectProps => {
                        console.log(objectProps.id);
                    });
                }}>
                    <AddTextIcon />
                </div>

                <div className="IconElemet custom_crop_icon" style={{zIndex: 0}} >
                    <CropIcon />
                </div>

                <div className="IconElemet"
                    onClick={() => {
                        imageEditorInst.current.undo().then(() => {

                        }).catch((error) => {
                            console.error("Undo failed:", error);
                        });

                    }}
                >
                    <UndoIcon />
                </div>

                <div className="IconElemet" onClick={() => {
                    imageEditorInst.current.redo().then(() => {

                    }).catch((error) => {
                        console.log("Redo failed:", error)
                    })
                }}
                >
                    <RedoIcon />
                </div>



            </div>
        </div>

    </div>
};

export default ImageEditor;
