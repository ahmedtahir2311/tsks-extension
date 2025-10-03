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
import { getToolStyle } from "./utils";

const { Canvas, PencilBrush, Rect, Circle, IText } = fabric;

const ImageEditor = ({ base64Image }) => {
  const canvasRef = useRef(null);
  const fabricCanvas = useRef(null);
  const [selectedColor, setSelectedColor] = useState("#E61B1B");
  const [showColorPicker, setShowColorPicker] = useState(false);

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
  const [canUndoState, setCanUndoState] = useState(false);
  
  // Blur functionality
  const startDrawingBlur = useRef(false);
  const blurBoxRef = useRef(null);
  const blurOverlayRef = useRef(null);
  const [isBlurMode, setIsBlurMode] = useState(false);
  const originalImageRef = useRef(null); // Store the original image
  const isApplyingPixelation = useRef(false); // Prevent multiple simultaneous applications

  const makeImg = async (base64Image) => {
    if (!base64Image) return;

    const imgElement = new Image();
    imgElement.src = base64Image;
    imgElement.crossOrigin = "anonymous"; // Needed for some images
    const containerWidth = canvasRef.current.parentElement.clientWidth - 50;

    imgElement.onload = () => {
      const imgWidth = imgElement.width;

      const imgHeight = imgElement.height;

      // Scale width to fit canvas, maintain original height
      const scaleX = containerWidth / imgWidth;

      const fabricImg = new fabric.Image(imgElement, {
        left: 0,
        top: 0,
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
      
      // Store the original image for restoration
      originalImageRef.current = fabricImg;
    };
  };

  useEffect(() => {
    if (!canvasRef.current) return;
    const containerWidth = canvasRef.current.parentElement.clientWidth - 50; // Subtract padding

    fabricCanvas.current = new Canvas(canvasRef.current, {
      selection: true,
      width: containerWidth,
      // excludeFromExport: true,
    });

    // Add canvas-level delete event
    fabricCanvas.current.on("selection:created", (e) => {
      const activeObject = e.selected[0];
      if (activeObject && activeObject.isBlurBox) {
        blurBoxRef.current = activeObject;
      }
    });

    makeImg(base64Image);

    return () => {
      fabricCanvas.current.dispose();
      if (blurredCanvasRef.current) {
        blurredCanvasRef.current.dispose();
      }
    };
  }, [base64Image]);

  const beforeMouseDown = () => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");
    fabricCanvas.current.forEachObject((obj) => {
      obj._origSelectable = obj.selectable;
      obj.selectable = false;
    });
    fabricCanvas.current.renderAll();
  };

  const onMouseUp = (chooseSelect: boolean = true) => {
    fabricCanvas.current.off("mouse:down");
    fabricCanvas.current.off("mouse:move");
    fabricCanvas.current.off("mouse:up");

    fabricCanvas.current.selection = true;
    fabricCanvas.current.defaultCursor = "default";
    fabricCanvas.current.hoverCursor = "default";

    fabricCanvas.current.forEachObject((obj) => {
      if (obj._origSelectable !== undefined) {
        obj.selectable = obj._origSelectable;
        delete obj._origSelectable;
      }
    });
    fabricCanvas.current.renderAll();

    const resultImage = fabricCanvas.current.toDataURL({
      format: "png",
      multiplier: 2,
    });

    reduxStore.dispatch({
      type: "updateImage",
      payload: resultImage,
    });
    if (chooseSelect) {
      setSelectedTool("Select");
    }
  };

  // Draw
  function enableDrawing(clr = selectedColor) {
    const brush = new PencilBrush(fabricCanvas.current);
    brush.color = clr;
    brush.width = 2;
    fabricCanvas.current.freeDrawingBrush = brush;
    fabricCanvas.current.freeDrawingBrush.color = clr; // Default color
    fabricCanvas.current.freeDrawingBrush.width = 2; // Brush thickness
    fabricCanvas.current.isDrawingMode = true;
    fabricCanvas.current.on("path:created", () => {
      reduxStore.dispatch({
        type: "updateImage",
        payload: fabricCanvas.current.toDataURL({
          format: "png",
          multiplier: 2,
        }),
      });

      fabricCanvas.current.renderAll();
    });
  }

  // Square
  const enableSqrMode = () => {
    beforeMouseDown();
    fabricCanvas.current.on("mouse:down", (event) => {
      fabricCanvas.current.selection = true;

      startDrawing.current = true;
      const pointer = fabricCanvas.current.getPointer(event.e);
      fabricCanvas.current.defaultCursor = "crosshair";
      fabricCanvas.current.hoverCursor = "crosshair";

      rectRef.current = new Rect({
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
      const width = Math.abs(pointer.x - rect.left);
      const left = width < 0 ? pointer.x : rect.left;

      // Calculate height and handle bottom-to-top drawing
      const height = Math.abs(pointer.y - rect.top);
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
    beforeMouseDown();

    fabricCanvas.current.on("mouse:down", (event) => {
      startDrawingCircle.current = true;
      const pointer = fabricCanvas.current.getPointer(event.e);

      circleRef.current = new Circle({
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
      fabricCanvas.current.defaultCursor = "default";
      if (circleRef.current)
        circleRef.current.set({ selectable: true, selected: true });

      onMouseUp();
    });
  };

  // Line
  const enableLineDrawMode = () => {
    beforeMouseDown();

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
    beforeMouseDown();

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
        isArrow: true,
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
    beforeMouseDown();

    fabricCanvas.current.on("mouse:down", (event) => {
      const pointer = fabricCanvas.current.getPointer(event.e);

      const text = new IText("", {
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

  // Simple pixelation functionality with real-time updates
  const enableBlurMode = () => {
    beforeMouseDown();
    setIsBlurMode(true);

    fabricCanvas.current.on("mouse:down", (event) => {
      startDrawingBlur.current = true;
      const pointer = fabricCanvas.current.getPointer(event.e);

      // Create a blur box with visible border during creation
      blurBoxRef.current = new Rect({
        left: pointer.x,
        top: pointer.y,
        fill: "transparent",
        stroke: "#ff6b6b",
        strokeWidth: 2,
        strokeDashArray: [5, 5],
        width: 0,
        height: 0,
        selectable: true,
        hasControls: false,
        hasBorders: false,
        isBlurBox: true,
      });

      fabricCanvas.current.add(blurBoxRef.current);
      fabricCanvas.current.setActiveObject(blurBoxRef.current);
    });

    fabricCanvas.current.on("mouse:move", (event) => {
      if (!startDrawingBlur.current || !blurBoxRef.current) return;

      const pointer = fabricCanvas.current.getPointer(event.e);
      const blurBox = blurBoxRef.current;

      const width = Math.abs(pointer.x - blurBox.left);
      const height = Math.abs(pointer.y - blurBox.top);

      blurBox.set({
        width: width,
        height: height,
      });
      fabricCanvas.current.renderAll();
    });

    fabricCanvas.current.on("mouse:up", () => {
      startDrawingBlur.current = false;
      if (blurBoxRef.current) {
        blurBoxRef.current.set({ selectable: true });
        blurBoxRef.current.setCoords();
        
        // Apply blur effect IMMEDIATELY
        applyBlurEffect();
        
        // Hide the border after blur is applied
        setTimeout(() => {
          if (blurBoxRef.current) {
            blurBoxRef.current.set({
              stroke: "transparent",
              strokeWidth: 0,
            });
            fabricCanvas.current.renderAll();
          }
        }, 200);
        
        // Add simple event listeners
        blurBoxRef.current.on("moving", () => {
          // Show border while moving
          blurBoxRef.current.set({
            stroke: "#ff6b6b",
            strokeWidth: 2,
            strokeDashArray: [5, 5],
          });
          fabricCanvas.current.renderAll();
        });
        
        blurBoxRef.current.on("modified", () => {
          // Hide border after moving and apply blur
          setTimeout(() => {
            if (blurBoxRef.current) {
              blurBoxRef.current.set({
                stroke: "transparent",
                strokeWidth: 0,
              });
              fabricCanvas.current.renderAll();
            }
          }, 100);
          applyBlurEffect();
        });
        
        // Show border when selected
        blurBoxRef.current.on("selected", () => {
          blurBoxRef.current.set({
            stroke: "#ff6b6b",
            strokeWidth: 2,
            strokeDashArray: [5, 5],
          });
          fabricCanvas.current.renderAll();
        });
        
        // Hide border when deselected
        blurBoxRef.current.on("deselected", () => {
          blurBoxRef.current.set({
            stroke: "transparent",
            strokeWidth: 0,
          });
          fabricCanvas.current.renderAll();
        });
        
        // Force render to commit changes immediately
        fabricCanvas.current.renderAll();
      }
      onMouseUp();
    });
  };

  // Restore original image before applying new pixelation
  const restoreOriginalImage = () => {
    if (!originalImageRef.current) return;
    
    const canvas = fabricCanvas.current;
    
    // Remove current background image
    const currentBackgroundImg = canvas.getObjects().find(obj => 
      obj.type === 'image' && 
      !obj.isBlurBox && 
      !obj.isArrow && 
      !obj.isPixelationOverlay
    );
    
    if (currentBackgroundImg) {
      canvas.remove(currentBackgroundImg);
    }
    
    // Add back the original image
    const originalImg = originalImageRef.current;
    canvas.add(originalImg);
    canvas.sendToBack(originalImg);
    canvas.renderAll();
  };

  const applyBlurEffect = () => {
    // Prevent multiple simultaneous applications
    if (isApplyingPixelation.current) {
      console.log("Blur already in progress, skipping...");
      return;
    }

    console.log("Applying blur effect...");
    if (!blurBoxRef.current) {
      console.log("No blur box found");
      return;
    }

    isApplyingPixelation.current = true;

    const blurBox = blurBoxRef.current;
    const canvas = fabricCanvas.current;
    
    console.log("Blur box position:", blurBox.left, blurBox.top, blurBox.width, blurBox.height);
    
    // First restore the original image
    restoreOriginalImage();
    
    // Get the original background image
    const backgroundImg = canvas.getObjects().find(obj => 
      obj.type === 'image' && 
      !obj.isBlurBox && 
      !obj.isArrow && 
      !obj.isPixelationOverlay
    );
    
    if (!backgroundImg) {
      console.log("No background image found");
      isApplyingPixelation.current = false;
      return;
    }

    console.log("Found background image, applying blur...");

    // Create a temporary canvas to apply blur
    const tempCanvas = document.createElement("canvas");
    const tempCtx = tempCanvas.getContext("2d");
    
    // Set canvas size to match the fabric canvas
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    
    // Draw the original background image first
    const img = new Image();
    img.onload = () => {
      // Draw the original image
      tempCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Create a clipping path for the blur area
      tempCtx.save();
      tempCtx.beginPath();
      tempCtx.rect(blurBox.left, blurBox.top, blurBox.width, blurBox.height);
      tempCtx.clip();
      
      // Apply intense blur filter to the clipped area
      tempCtx.filter = "blur(20px)";
      tempCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
      tempCtx.restore();
      
      // Convert to data URL
      const blurredDataURL = tempCanvas.toDataURL("image/png");
      
      // Create a new fabric image from the blurred data
      const blurredImg = new Image();
      blurredImg.onload = () => {
        const fabricBlurredImg = new fabric.Image(blurredImg, {
          left: 0,
          top: 0,
          selectable: false,
          evented: false,
          hasControls: false,
        });

        // Replace the background image in-place
        canvas.remove(backgroundImg);
        canvas.add(fabricBlurredImg);
        canvas.sendToBack(fabricBlurredImg);
        canvas.bringToFront(blurBox); // Keep blur box on top
        
        // Force render and mark as modified
        canvas.renderAll();
        canvas.fire("object:modified", { target: fabricBlurredImg });

        console.log("Blur applied successfully");
        
        // Reset the flag
        isApplyingPixelation.current = false;

        // Update Redux store
        const resultImage = canvas.toDataURL({
          format: "png",
          multiplier: 2,
        });

        reduxStore.dispatch({
          type: "updateImage",
          payload: resultImage,
        });
      };
      blurredImg.src = blurredDataURL;
    };
    
    // Get the original image data from the background image
    const originalDataURL = backgroundImg.toDataURL({
      format: "png",
      multiplier: 1,
    });
    img.src = originalDataURL;
  };

  // Force blur effect - this will be called aggressively
  const forceBlur = () => {
    console.log("Force blur called");
    if (blurBoxRef.current) {
      applyBlurEffect();
    }
  };

  // Pixelation effect for hiding sensitive information
  const pixelateImage = (imageData, x, y, width, height, pixelSize = 8) => {
    const data = imageData.data;
    const w = imageData.width;
    const h = imageData.height;
    
    for (let py = y; py < y + height; py += pixelSize) {
      for (let px = x; px < x + width; px += pixelSize) {
        // Get the color of the first pixel in this block
        const pixelIndex = (py * w + px) * 4;
        const r = data[pixelIndex];
        const g = data[pixelIndex + 1];
        const b = data[pixelIndex + 2];
        const a = data[pixelIndex + 3];
        
        // Apply this color to all pixels in the block
        for (let blockY = py; blockY < Math.min(py + pixelSize, y + height); blockY++) {
          for (let blockX = px; blockX < Math.min(px + pixelSize, x + width); blockX++) {
            const blockIndex = (blockY * w + blockX) * 4;
            data[blockIndex] = r;
            data[blockIndex + 1] = g;
            data[blockIndex + 2] = b;
            data[blockIndex + 3] = a;
          }
        }
      }
    }
    
    return imageData;
  };

  // Real-time pixelation application during interactions
  const applyRealTimePixelation = () => {
    if (!blurBoxRef.current) return;
    
    const blurBox = blurBoxRef.current;
    const canvas = fabricCanvas.current;
    
    // Remove existing pixelation overlay
    const existingPixelationOverlay = canvas.getObjects().find(obj => obj.isPixelationOverlay);
    if (existingPixelationOverlay) {
      canvas.remove(existingPixelationOverlay);
    }
    
    // Get the original background image
    const backgroundImg = canvas.getObjects().find(obj => 
      obj.type === 'image' && 
      !obj.isBlurBox && 
      !obj.isArrow && 
      !obj.isPixelationOverlay
    );
    
    if (!backgroundImg) return;

    // Create a temporary canvas for real-time pixelation
    const tempCanvas = document.createElement("canvas");
    const tempCtx = tempCanvas.getContext("2d");
    
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    
    const img = new Image();
    img.onload = () => {
      // Draw the original image
      tempCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Get image data for pixelation
      const imageData = tempCtx.getImageData(0, 0, canvas.width, canvas.height);
      
      // Apply pixelation to the specific area
      const pixelatedImageData = pixelateImage(
        imageData, 
        Math.floor(blurBox.left), 
        Math.floor(blurBox.top), 
        Math.floor(blurBox.width), 
        Math.floor(blurBox.height),
        12 // Pixel size for strong pixelation effect
      );
      
      // Put the pixelated image data back
      tempCtx.putImageData(pixelatedImageData, 0, 0);
      
      // Create pixelation overlay
      const pixelatedDataURL = tempCanvas.toDataURL("image/png");
      const pixelatedImg = new Image();
      pixelatedImg.onload = () => {
        const fabricPixelatedImg = new fabric.Image(pixelatedImg, {
          left: 0,
          top: 0,
          selectable: false,
          evented: false,
          hasControls: false,
          isPixelationOverlay: true,
        });

        canvas.add(fabricPixelatedImg);
        canvas.sendToBack(fabricPixelatedImg);
        canvas.bringToFront(blurBox);
        canvas.renderAll();
      };
      pixelatedImg.src = pixelatedDataURL;
    };
    
    const originalDataURL = backgroundImg.toDataURL({
      format: "png",
      multiplier: 1,
    });
    img.src = originalDataURL;
  };

  const removeBlurBox = () => {
    if (blurBoxRef.current) {
      // Remove blur box and pixelation overlay
      const canvas = fabricCanvas.current;
      const pixelationOverlay = canvas.getObjects().find(obj => obj.isPixelationOverlay);
      if (pixelationOverlay) {
        canvas.remove(pixelationOverlay);
      }
      canvas.remove(blurBoxRef.current);
      blurBoxRef.current = null;
      canvas.renderAll();
      
      // Update Redux store
      const resultImage = canvas.toDataURL({
        format: "png",
        multiplier: 2,
      });

      reduxStore.dispatch({
        type: "updateImage",
        payload: resultImage,
      });
    }
  };

  // Add keyboard event listener for delete key
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Delete" || event.key === "Backspace") {
        const activeObject = fabricCanvas.current.getActiveObject();
        console.log("Delete key pressed, active object:", activeObject);
        
        if (activeObject) {
          if (activeObject.isBlurBox) {
            console.log("Deleting blur box...");
            removeBlurBox();
          } else {
            console.log("Deleting regular object...");
            fabricCanvas.current.remove(activeObject);
            fabricCanvas.current.renderAll();
          }
          event.preventDefault();
        }
      }
    };

    // Add to both document and canvas
    document.addEventListener("keydown", handleKeyDown);
    if (fabricCanvas.current) {
      fabricCanvas.current.on("key:down", handleKeyDown);
    }
    
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (fabricCanvas.current) {
        fabricCanvas.current.off("key:down", handleKeyDown);
      }
    };
  }, []);

  // Undo
  const undo = () => {
    if (fabricCanvas.current.undo) {
      fabricCanvas.current.undo();
      setCanUndoState((prev) => !prev);
      
      // Simply enable select mode - let Fabric.js handle the rest
      enableSelect();
    }
  };

  // Redo
  const redo = () => {
    if (fabricCanvas.current.redo) {
      fabricCanvas.current.redo();
      setCanUndoState((prev) => !prev);
      
      // Simply enable select mode - let Fabric.js handle the rest
      enableSelect();
    }
  };

  function enableSelect() {
    setSelectedTool("Select");
    fabricCanvas.current.forEachObject((obj) => {
      if (obj._origSelectable !== undefined) {
        obj.selectable = obj._origSelectable;
        delete obj._origSelectable;
      }
      // Ensure blur boxes are always selectable
      if (obj.isBlurBox) {
        obj.selectable = true;
      }
    });
    fabricCanvas.current.selection = true;
  }

  const toolsList = () => {
    return [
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
        tooltipText: "Blur (Hide sensitive info)",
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
        disabled: !fabricCanvas?.current?.canUndo(),
      },
      {
        name: "Redo",
        icon: RedoIcon,
        tooltipText: "Redo",
        onClick: redo,
        disabled: !fabricCanvas?.current?.canRedo(),
      },
    ];
  };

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
        overflowY: "hidden",
        maxHeight: "90vh",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "40px 28px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          background: "white",
          padding: "7px",
          minWidth: "30px",
          borderRadius: "10px",
          width: "fit-content",
          margin: "0px auto",
          position: "sticky",
          top: "0px",
          zIndex: 1,
          boxShadow: "0px 4px 4px 0px #00000040",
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
          {toolsList().map((tool) => (
            <IconButton
              key={tool.name}
              onClick={() => {
                onIconClick(tool);
              }}
              Icon={tool.icon}
              style={{ ...getToolStyle(selectedTool, tool.name) }}
              tooltip={tool.tooltipText}
              disabled={tool?.disabled}
            />
          ))}
        </div>
        {showColorPicker && (
          <div
            style={{
              padding: "8px",
              background: "white",
              boxShadow: "rgba(0, 0, 0, 0.1) 0px 2px 12px",
              top: "60px",
              position: "absolute",
              zIndex: 1,
              borderRadius: "10px",
              margin: "0 10px",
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
                const activeObjects = fabricCanvas.current.getActiveObjects();

                activeObjects.forEach((obj) => {
                  if (
                    obj instanceof fabric.Rect ||
                    obj instanceof fabric.Circle ||
                    obj instanceof fabric.Line ||
                    obj instanceof fabric.Path
                  ) {
                    obj.set({
                      stroke: clr,
                    });
                  }

                  if (obj.fill && obj.fill !== "transparent") {
                    obj.set({
                      fill: clr,
                    });
                  }

                  if (obj?.isArrow) {
                    for (const o of obj._objects) {
                      o.set({
                        stroke: clr,
                        fill: clr,
                      });
                    }
                  }

                  const resultImage = fabricCanvas.current.toDataURL({
                    format: "png",
                    multiplier: 2,
                  });

                  reduxStore.dispatch({
                    type: "updateImage",
                    payload: resultImage,
                  });
                  fabricCanvas.current.renderAll();
                });
              }}
            />
          </div>
        )}
      </div>
      <canvas
        ref={canvasRef}
        height={800}
        style={{
          width: "100%",
          height: "auto",
          marginTop: "0px",
        }}
      />
    </div>
  );
};

export default ImageEditor;
