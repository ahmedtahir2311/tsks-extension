import React, { useEffect, useRef, useState } from 'react';
import TuiImageEditor from 'tui-image-editor';

import ArrowIcon from '../../assets/icons/arrowIcon';
import DrawIcon from '../../assets/icons/drawIcon';
import LineIcon from '../../assets/icons/lineIcon';
import RectangleIcon from '../../assets/icons/rectangleIcon';
import RedoIcon from '../../assets/icons/redoIcon';
import AddTextIcon from '../../assets/icons/textIcon';
import UndoIcon from '../../assets/icons/undoIcon';
import CropIcon from '../../assets/icons/cropIcon';
import CircleIcon from '../../assets/icons/circleIcon';

import style from './style.module.scss';
import IconButton from './icon-button';

import 'tui-image-editor/dist/tui-image-editor.css';
import './image-editor.css';
import ColorPicker from '../color-picker';

const ImageEditor = ({ base64Image, onSave }) => {
  const rootEl = useRef<any>(null);
  const imageEditorInst = useRef<any>(null);
  const [isModified, setIsModified] = useState(false);
  const [selectedTool, setSelectedTool] = useState(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [selectedColor, setSelectedColor] = useState('#E61B1B');
  const [isUndoStackEmpty, setIsUndoStackEmpty] = useState(true);

  const includeUI = {
    uiSize: {
      width: '100%',
      height: `${window.innerHeight - 260}px`,
    },
    submenu: false,
  };

  const selectionStyle = {
    cornerSize: 5,
    rotatingPointOffset: 20,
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
          menuBarPosition: 'none',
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
    setIsUndoStackEmpty(imageEditorInst?.current?.isEmptyUndoStack());
  }, [imageEditorInst?.current]);

  useEffect(() => {
    if (isModified) {
      const resultImage = imageEditorInst.current.toDataURL();
      onSave(resultImage);
      setIsModified(false); // Reset isModified after saving
    }
  }, [isModified, onSave]);

  const getToolStyle = (tool) => {
    return selectedTool === tool ? { backgroundColor: '#F3F3F3' } : {};
  };

  const btnsList = [
    {
      name: 'Draw',
      icon: DrawIcon,
      tooltipText: 'Draw',
      onClick: () => {
        imageEditorInst.current?.discardSelection();
        imageEditorInst.current.startDrawingMode('FREE_DRAWING', {
          color: selectedColor,
        });
        imageEditorInst?.current?.changeCursor(DrawIcon);
        setSelectedTool('Draw');
      },
    },
    {
      name: 'Rectangle',
      icon: RectangleIcon,
      tooltipText: 'Rectangle',
      onClick: () => {
        imageEditorInst?.current?.stopDrawingMode();
        imageEditorInst.current?.discardSelection();
        imageEditorInst.current.startDrawingMode('SHAPE');
        imageEditorInst.current.setDrawingShape('rect', {
          fill: 'transparent',
          stroke: selectedColor,
          strokeWidth: 6,
        });
        setSelectedTool('Rectangle');
      },
    },
    {
      name: 'Circle',
      icon: CircleIcon,
      tooltipText: 'Circle',
      onClick: () => {
        imageEditorInst?.current?.stopDrawingMode();
        imageEditorInst.current?.discardSelection();
        imageEditorInst.current.startDrawingMode('SHAPE');
        imageEditorInst.current.setDrawingShape('circle', {
          fill: 'transparent',
          stroke: selectedColor,
          strokeWidth: 6,
        });
        setSelectedTool('Circle');
      },
    },
    {
      name: 'Arrow',
      icon: ArrowIcon,
      tooltipText: 'Arrow',
      onClick: () => {
        imageEditorInst?.current?.stopDrawingMode();
        imageEditorInst.current?.discardSelection();

        imageEditorInst.current.startDrawingMode('LINE_DRAWING', {
          width: 20,
          color: selectedColor,
          arrowType: {
            tail: 'chevron', // arrow
          },
        });
        setSelectedTool('Arrow');
      },
    },
    {
      name: 'Line',
      icon: LineIcon,
      tooltipText: 'Line',
      onClick: () => {
        imageEditorInst?.current?.stopDrawingMode();
        imageEditorInst.current?.discardSelection();
        imageEditorInst.current.startDrawingMode('LINE_DRAWING', {
          width: 20,
          color: selectedColor,
          arrowType: {
            tail: 'none',
            // color: `red`
          },
        });
        setSelectedTool('Line');
      },
    },
    {
      name: 'Text',
      icon: AddTextIcon,
      tooltipText: 'Text',
      onClick: () => {
        imageEditorInst.current?.discardSelection();
        imageEditorInst.current
          .addText('init text', {
            styles: {
              fill: selectedColor,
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
        setSelectedTool('Text');
      },
    },
    {
      name: 'Crop',
      icon: CropIcon,
      tooltipText: 'Crop',
      onClick: () => {
        imageEditorInst.current?.stopDrawingMode();
        imageEditorInst.current?.startDrawingMode('CROPPER');
        setSelectedTool('Crop');
      },
    },
    {
      name: 'Undo',
      icon: UndoIcon,
      tooltipText: 'Undo',
      style: {
        cursor: isUndoStackEmpty ? 'not-allowed' : 'pointer',
      },
      onClick: () => {
        if (isUndoStackEmpty) return;
        imageEditorInst.current
          .undo()
          .then()
          .catch((error) => {
            console.error('Undo failed:', error);
          });
        () => setIsModified(true);
      },
    },
    {
      name: 'Redo',
      icon: RedoIcon,
      tooltipText: 'Redo',
      onClick: () => {
        imageEditorInst.current
          .redo()
          .then()
          .catch((error) => {
            console.log('Redo failed:', error);
          });
        setIsModified(true);
      },
    },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <div className={style.imageWrapper}>
        <div className={style.iconContainer}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                cursor: 'pointer',
                border: `2px solid #676565`,
                borderRadius: '50%',
              }}
              onClick={() => {
                setShowColorPicker(!showColorPicker);
                imageEditorInst?.current?.stopDrawingMode();
                imageEditorInst.current?.discardSelection();
              }}
            >
              <circle cx="12" cy="12" r="12" fill={selectedColor} />
            </svg>
            <span
              style={{
                border: '1px solid rgb(214, 214, 214)',
                height: '20px',
                marginLeft: '10px',
              }}
            />
          </div>

          {btnsList.map((btn) => (
            <IconButton
              key={btn.name}
              onClick={btn.onClick}
              Icon={btn.icon}
              style={{ ...getToolStyle(btn.name), ...btn.style }}
              tooltip={btn.tooltipText}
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
        </div>{' '}
      </div>
      <div id="crosscheck-image-editor" style={{ height: '100%' }}>
        <div ref={rootEl} />
      </div>
    </div>
  );
};

export default ImageEditor;
