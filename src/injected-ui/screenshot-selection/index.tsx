import { useEffect, useRef, useState } from 'react';
import { captureSelectedArea } from '../../common';

function ScreenshotSelection() {
  const overlayRef = useRef(null);
  const isSelectingRef = useRef(false); // Ref to track isSelecting state
  const startPositionRef = useRef({ x: 0, y: 0 }); // Ref for startPosition used in event handlers
  const selectionDimensionsRef = useRef({
    height: 0,
    width: 0,
    x: 0,
    y: 0,
  }); // Ref for selectionDimensions used in event handlers
  const [startPosition, setStartPosition] = useState({ x: 0, y: 0 });
  const [selectionDimensions, setSelectionDimensions] = useState({
    height: 0,
    width: 0,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    const startSelection = (e) => {
      const rect = overlayRef.current.getBoundingClientRect();
      isSelectingRef.current = true; // Update ref on mousedown
      const newStartPosition = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
      startPositionRef.current = newStartPosition; // Update ref
      setStartPosition(newStartPosition); // Update state for rendering
    };

    const updateSelection = (e) => {
      if (isSelectingRef.current) {
        // Check ref to see if we're selecting
        const rect = overlayRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const width = Math.abs(x - startPositionRef.current.x);
        const height = Math.abs(y - startPositionRef.current.y);
        const newX =
          x < startPositionRef.current.x ? x : startPositionRef.current.x;
        const newY =
          y < startPositionRef.current.y ? y : startPositionRef.current.y;
        const newSelectionDimensions = { x: newX, y: newY, width, height };
        selectionDimensionsRef.current = newSelectionDimensions; // Update ref
        setSelectionDimensions(newSelectionDimensions); // Update state for rendering
      }
    };

    const completeSelection = async () => {
      if (!isSelectingRef.current) return; // Check ref to ensure we were selecting
      isSelectingRef.current = false; // Update ref on mouseup
      // Use the selection dimensions as needed;

      captureSelectedArea({
        type: 'captureSelectedArea',
        selectionDimensions: selectionDimensionsRef.current,
      });
    };

    // Attach event listeners
    const overlayCurrent = overlayRef.current;
    overlayCurrent.addEventListener('mousedown', startSelection);
    overlayCurrent.addEventListener('mousemove', updateSelection);
    window.addEventListener('mouseup', completeSelection);

    return () => {
      // Cleanup event listeners
      overlayCurrent?.removeEventListener('mousedown', startSelection);
      overlayCurrent?.removeEventListener('mousemove', updateSelection);
      window?.removeEventListener('mouseup', completeSelection);
    };
  }, []); // Empty dependency array - event listeners attached once

  return (
    <>
      <div ref={overlayRef} className={'overlay'}>
        <div
          style={{
            position: 'absolute',
            top: `${selectionDimensions.y}px`, // Adjust position to compensate for border
            left: `${selectionDimensions.x}px`, // Adjust position to compensate for border
            width: `${selectionDimensions.width}px`, // Subtract border width to maintain selection size
            height: `${selectionDimensions.height}px`, // Subtract border height to maintain selection size
            border: `${2.5}px dashed #E25E3E`,
            boxSizing: 'border-box', // Ensure border is included in dimensions
            pointerEvents: 'none', // Ensure this doesn't interfere with selection
          }}
        ></div>

        {isSelectingRef.current && (
          <>
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: `${selectionDimensions.y}px`,
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
              }}
            ></div>
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: `calc(100vh - ${
                  selectionDimensions.y + selectionDimensions.height
                }px)`,
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
              }}
            ></div>
            <div
              style={{
                position: 'absolute',
                top: `${selectionDimensions.y}px`,
                left: 0,
                width: `${selectionDimensions.x}px`,
                height: `${selectionDimensions.height}px`,
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
              }}
            ></div>
            <div
              style={{
                position: 'absolute',
                top: `${selectionDimensions.y}px`,
                right: 0,
                width: `calc(100vw - ${
                  selectionDimensions.x + selectionDimensions.width
                }px)`,
                height: `${selectionDimensions.height}px`,
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
              }}
            ></div>
          </>
        )}
      </div>
    </>
  );
}

export default ScreenshotSelection;
