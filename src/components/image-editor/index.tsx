import React, { useEffect, useRef, useState } from 'react';
import TuiImageEditor from 'tui-image-editor';
import 'tui-image-editor/dist/tui-image-editor.css';
import 'tui-color-picker/dist/tui-color-picker.css';
import './imageEditor.css';
import ArrowIcon from '../../assets/icons/arrowIcon';
// import CircleIcon from "../../assets/icons/circleIcon";
import DrawIcon from '../../assets/icons/drawIcon';
import LineIcon from '../../assets/icons/lineIcon';
import RectangleIcon from '../../assets/icons/rectangleIcon';
import RedoIcon from '../../assets/icons/redoIcon';
import AddTextIcon from '../../assets/icons/textIcon';
import UndoIcon from '../../assets/icons/undoIcon';
import CropIcon from '../../assets/icons/cropIcon';
import CircleIcon from '../../assets/icons/circleIcon';

const ImageEditor = ({ base64Image, onSave }) => {
  const rootEl = useRef<any>(null);
  const imageEditorInst = useRef<any>(null);
  const [isModified, setIsModified] = useState(false);
  const [selectedTool, setSelectedTool] = useState(null);
  const [tooltipText, setTooltipText] = useState(''); // State to store tooltip text

  // const [showColorPicker, setShowColorPicker] = useState<boolean>(true)
  // const [color, setColor] = useState<string>("#000"); // Initial color is white
  // const handleColorChange = (newColor: any) => {
  //   setColor(newColor.hex); // Update color state when color changes
  // };

  const includeUI = {
    uiSize: {
      
      width: '100%',
      height: `${window.innerHeight - 260}px`,
    },
    // menu: ['crop'],
    // initMenu: "crop",
    menuBarPosition: 'bottom',
  };

  const cssMaxWidth = 700;
  const cssMaxHeight = 700;
  const selectionStyle = {
    cornerSize: 20,
    rotatingPointOffset: 70,
    color: 'green',
  };

  useEffect(() => {
    if (base64Image) {
      imageEditorInst.current = new TuiImageEditor(rootEl.current, {
        includeUI: {
          loadImage: {
            path: base64Image,
            name: 'Sample Image',
          },
          ...includeUI,
        },
        cssMaxWidth: window.innerWidth - 250,
        cssMaxHeight: window.innerHeight,
        selectionStyle: selectionStyle,
      });
      imageEditorInst.current.on('change', () => setIsModified(true));
      imageEditorInst.current.on('objectAdded', () => setIsModified(true));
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
    setTooltipText(tool);
    // handleAlterColorPIcker() // Close color picker when any tool is selected
  };

  const getToolStyle = (tool) => {
    return selectedTool === tool ? { backgroundColor: '#F3F3F3' } : {};
  };

  return (
    <div style={{ position: 'relative', flex: 1 }}>
      <div ref={rootEl} />;
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          position: 'absolute',
          top: '0',
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-evenly',
            alignItems: 'center',
            maxWidth: '450px',
            width: '100%',
            boxShadow: '0px 4px 4px 0px #00000040',
            borderRadius: '10px',
            padding: '10px, 20px, 10px, 20px',
            position: 'relative',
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
            style={getToolStyle('Draw')}
            onClick={() => {
              imageEditorInst.current?.discardSelection();
              imageEditorInst.current.startDrawingMode('FREE_DRAWING', {
                color: `#F96E6E`,
              });
              handleToolClick('Draw');
            }}
            onMouseOver={() => setTooltipText('Draw')}
            onMouseLeave={() => setTooltipText('')}
          >
            {tooltipText === 'Draw' && (
              <span className="Tooltip">{tooltipText}</span>
            )}
            <DrawIcon />
          </div>
          <div
            className="IconElemet"
            style={getToolStyle('Rectangle')}
            onClick={() => {
              imageEditorInst?.current?.stopDrawingMode();
              imageEditorInst.current?.discardSelection();
              imageEditorInst?.current
                ?.addShape('rect', {
                  fill: 'transparent',
                  stroke: `#F96E6E`,
                  strokeWidth: 14,
                  height: 400,
                  width: 400,
                  isRegular: false,
                })
                .then((objectProps) => {
                  console.log(objectProps.id);
                })
                .catch((e) => console.log(e));
              handleToolClick('Rectangle');
            }}
            onMouseOver={() => setTooltipText('Rectangle')}
            onMouseLeave={() => setTooltipText('')}
          >
            {tooltipText === 'Rectangle' && (
              <span className="Tooltip">{tooltipText}</span>
            )}
            <RectangleIcon />
          </div>
          <div
            className="IconElemet"
            style={getToolStyle('Circle')}
            onClick={() => {
              imageEditorInst?.current?.stopDrawingMode();
              imageEditorInst.current?.discardSelection();
              imageEditorInst.current
                ?.addShape('circle', {
                  fill: 'transparent',
                  stroke: '#F96E6E',
                  width: 200,
                  height: 200,
                  strokeWidth: 14,
                  rx: 200,
                  ry: 200,
                  isRegular: true,
                })
                .then((objectProps) => {
                  console.log(objectProps.id);
                });
              handleToolClick('Circle');
            }}
            onMouseOver={() => setTooltipText('Circle')}
            onMouseLeave={() => setTooltipText('')}
          >
            {tooltipText === 'Circle' && (
              <span className="Tooltip">{tooltipText}</span>
            )}
            <CircleIcon />
          </div>

          <div
            className="IconElemet"
            style={getToolStyle('Arrow')}
            onClick={() => {
              imageEditorInst?.current?.stopDrawingMode();
              imageEditorInst.current?.discardSelection();

              imageEditorInst.current.startDrawingMode('LINE_DRAWING', {
                width: 20,
                color: '#F96E6E',
                arrowType: {
                  tail: 'chevron', // arrow
                },
              });
              handleToolClick('Arrow');
            }}
            onMouseOver={() => setTooltipText('Arrow')}
            onMouseLeave={() => setTooltipText('')}
          >
            {tooltipText === 'Arrow' && (
              <span className="Tooltip">{tooltipText}</span>
            )}
            <ArrowIcon />
          </div>

          <div
            className="IconElemet"
            style={getToolStyle('Line')}
            onClick={() => {
              imageEditorInst?.current?.stopDrawingMode();
              imageEditorInst.current?.discardSelection();
              imageEditorInst.current.startDrawingMode('LINE_DRAWING', {
                width: 20,
                color: '#F96E6E',
                arrowType: {
                  tail: 'none',
                  // color: `red`
                },
              });
              handleToolClick('Line');
            }}
            onMouseOver={() => setTooltipText('Line')}
            onMouseLeave={() => setTooltipText('')}
          >
            {tooltipText === 'Line' && (
              <span className="Tooltip">{tooltipText}</span>
            )}
            <LineIcon />
          </div>

          <div
            className="IconElemet"
            style={getToolStyle('Text')}
            onClick={() => {
              imageEditorInst.current?.discardSelection();
              imageEditorInst.current
                .addText('init text', {
                  styles: {
                    fill: '#F96E6E',
                    fontSize: 150,
                    fontWeight: 'bold',
                  },
                  position: {
                    x: 300,
                    y: 300,
                  },
                })
                .then((objectProps) => {
                  console.log(objectProps.id);
                });
              handleToolClick('Text');
            }}
            onMouseOver={() => setTooltipText('Text')}
            onMouseLeave={() => setTooltipText('')}
          >
            {tooltipText === 'Text' && (
              <span className="Tooltip">{tooltipText}</span>
            )}
            <AddTextIcon />
          </div>

          <div
            className="IconElemet custom_crop_icon"
            style={{ zIndex: 0 }}
            onMouseOver={() => setTooltipText('Crop')}
            onMouseLeave={() => setTooltipText('')}
          >
            {tooltipText === 'Crop' && (
              <span className="Tooltip">{tooltipText}</span>
            )}
            <CropIcon />
          </div>

          <div className="IconElemet straightLine"></div>

          <div
            className="IconElemet"
            onClick={() => {
              imageEditorInst.current
                .undo()
                .then()
                .catch((error) => {
                  console.error('Undo failed:', error);
                });
              () => setIsModified(true);
            }}
            onMouseOver={() => setTooltipText('Undo')}
            onMouseLeave={() => setTooltipText('')}
          >
            {tooltipText === 'Undo' && (
              <span className="Tooltip">{tooltipText}</span>
            )}
            <UndoIcon
              isStackEmpty={Boolean(
                imageEditorInst?.current?.isEmptyUndoStack()
              )}
            />
          </div>

          <div
            className="IconElemet"
            onClick={() => {
              imageEditorInst.current
                .redo()
                .then()
                .catch((error) => {
                  console.log('Redo failed:', error);
                });
              setIsModified(true);
            }}
            onMouseOver={() => setTooltipText('Redo')}
            onMouseLeave={() => setTooltipText('')}
          >
            {tooltipText === 'Redo' && (
              <span className="Tooltip">{tooltipText}</span>
            )}
            <RedoIcon
              isStackEmpty={Boolean(
                imageEditorInst?.current?.isEmptyRedoStack()
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
