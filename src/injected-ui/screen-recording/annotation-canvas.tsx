import React, { useCallback, useEffect, useRef, useState } from 'react';
import DrawIcon from '../../assets/icons/drawIcon';
import LineIcon from '../../assets/icons/lineIcon';
import RectangleIcon from '../../assets/icons/rectangleIcon';
import CircleIcon from '../../assets/icons/circleIcon';
import UndoIcon from '../../assets/icons/undoIcon';
import Tooltip from '../../components/tooltip';

type AnnotationTool = 'draw' | 'line' | 'rectangle' | 'circle';

const MAX_HISTORY = 10;

interface AnnotationCanvasProps {
  onClose: () => void;
}

const AnnotationCanvas: React.FC<AnnotationCanvasProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);
  const [selectedTool, setSelectedTool] = useState<AnnotationTool>('draw');
  const [currentColor, setCurrentColor] = useState('#FF5733');
  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
  const [drawingHistory, setDrawingHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas to full screen size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      setContext(ctx);

      // Save initial blank canvas
      const initialState = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setDrawingHistory([initialState]);
      setHistoryIndex(0);
    }

    // Handle window resize
    const handleResize = () => {
      if (canvas) {
        // Save current drawing
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        if (tempCtx && ctx) {
          tempCtx.drawImage(canvas, 0, 0);
        }

        // Resize canvas
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Restore drawing
        if (ctx && tempCtx) {
          ctx.drawImage(tempCanvas, 0, 0);
          ctx.strokeStyle = currentColor;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Update color when it changes
  useEffect(() => {
    if (context) {
      context.strokeStyle = currentColor;
    }
  }, [currentColor, context]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!context) return;

      setIsDrawing(true);
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setStartPoint({ x, y });

      if (selectedTool === 'draw') {
        context.beginPath();
        context.moveTo(x, y);
      }
    },
    [context, selectedTool]
  );

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing || !context || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (selectedTool === 'draw') {
      context.lineTo(x, y);
      context.stroke();
    } else {
      // For shapes, we need to redraw on each mouse move
      // First, restore the canvas to the previous state
      if (historyIndex >= 0 && drawingHistory[historyIndex]) {
        context.putImageData(drawingHistory[historyIndex], 0, 0);
      }

      // Then draw the current shape
      context.beginPath();

      if (selectedTool === 'line') {
        context.moveTo(startPoint.x, startPoint.y);
        context.lineTo(x, y);
      } else if (selectedTool === 'rectangle') {
        const width = x - startPoint.x;
        const height = y - startPoint.y;
        context.rect(startPoint.x, startPoint.y, width, height);
      } else if (selectedTool === 'circle') {
        const radius = Math.sqrt(
          Math.pow(x - startPoint.x, 2) + Math.pow(y - startPoint.y, 2)
        );
        context.arc(startPoint.x, startPoint.y, radius, 0, 2 * Math.PI);
      }

      context.stroke();
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing || !context || !canvasRef.current) return;

    setIsDrawing(false);

    // Save the current state to history
    const currentState = context.getImageData(
      0,
      0,
      canvasRef.current.width,
      canvasRef.current.height
    );

    // Remove any forward history if we drew after undoing
    const newHistory = drawingHistory.slice(0, historyIndex + 1);
    const limitedHistory =
      newHistory.length >= MAX_HISTORY
        ? [...newHistory.slice(-(MAX_HISTORY - 1)), currentState]
        : [...newHistory, currentState];
    setDrawingHistory(limitedHistory);
    setHistoryIndex(limitedHistory.length - 1);
  };

  const handleUndo = () => {
    if (!context || !canvasRef.current || historyIndex <= 0) return;

    const newIndex = historyIndex - 1;
    setHistoryIndex(newIndex);

    if (drawingHistory[newIndex]) {
      context.putImageData(drawingHistory[newIndex], 0, 0);
    }
  };

  const handleToolSelect = (tool: AnnotationTool) => {
    setSelectedTool(tool);
  };

  const renderIcon = (Icon) => <Icon />;

  const toolButtons = [
    { tool: 'draw' as AnnotationTool, icon: DrawIcon, tooltip: 'Draw freely' },
    { tool: 'line' as AnnotationTool, icon: LineIcon, tooltip: 'Draw line' },
    {
      tool: 'rectangle' as AnnotationTool,
      icon: RectangleIcon,
      tooltip: 'Draw rectangle',
    },
    {
      tool: 'circle' as AnnotationTool,
      icon: CircleIcon,
      tooltip: 'Draw circle',
    },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 2147483646,
        pointerEvents: 'all',
      }}
      id="annotation"
    >
      <canvas
        ref={canvasRef}
        id="annotation"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          cursor: 'crosshair',
          zIndex: 1,
        }}
      />

      <div
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '20px',
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          padding: '10px 15px',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
          zIndex: 2,
        }}
        id="annotation-toolbar"
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            borderRight: '1px solid #eee',
            paddingRight: '15px',
          }}
        >
          {toolButtons.map((btn) => (
            <div
              key={btn.tool}
              style={{
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '4px',
                cursor: 'pointer',
                backgroundColor:
                  selectedTool === btn.tool ? '#f3f3f3' : 'transparent',
              }}
              onClick={() => handleToolSelect(btn.tool)}
            >
              <Tooltip text={btn.tooltip}>{renderIcon(btn.icon)}</Tooltip>
            </div>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            borderRight: '1px solid #eee',
            paddingRight: '15px',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px',
              cursor: 'pointer',
              opacity: historyIndex <= 0 ? 0.5 : 1,
            }}
            onClick={handleUndo}
          >
            <Tooltip text="Undo">{renderIcon(UndoIcon)}</Tooltip>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '5px',
            }}
          >
            {[
              '#FF5733',
              '#33FF57',
              '#3357FF',
              '#FFFF33',
              '#FF33FF',
              '#FFFFFF',
              '#000000',
            ].map((color) => (
              <div
                key={color}
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  border: '1px solid #ddd',
                  backgroundColor: color,
                  boxShadow: currentColor === color ? '0 0 0 2px #333' : 'none',
                }}
                onClick={() => setCurrentColor(color)}
              />
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <button
            style={{
              backgroundColor: '#e25e3e',
              color: 'white',
              border: 'none',
              padding: '8px 15px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnnotationCanvas;
