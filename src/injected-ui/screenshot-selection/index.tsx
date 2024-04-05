import { useEffect, useRef, useState } from 'react';
import style from './screenshot-selection.module.scss';
import { screenshotAction } from '../../common';

function ScreenshotSelection(props) {
  const overlayRef = useRef(null);
  const isSelectingRef = useRef(false); // Ref to track isSelecting state
  const [startPosition, setStartPosition] = useState({ x: 0, y: 0 });
  const [selectionDimensions, setSelectionDimensions] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const startSelection = (e) => {
      const rect = overlayRef.current.getBoundingClientRect();
      isSelectingRef.current = true; // Update ref on mousedown
      setStartPosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    };

    const updateSelection = (e) => {
      if (isSelectingRef.current) {
        // Check ref to see if we're selecting
        const rect = overlayRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const width = Math.abs(x - startPosition.x);
        const height = Math.abs(y - startPosition.y);
        const newX = x < startPosition.x ? x : startPosition.x;
        const newY = y < startPosition.y ? y : startPosition.y;
        setSelectionDimensions({ x: newX, y: newY, width, height });
      }
    };

    const completeSelection = () => {
      if (!isSelectingRef.current) return; // Check ref to ensure we were selecting
      isSelectingRef.current = false; // Update ref on mouseup
      // Use the selection dimensions as needed
      screenshotAction({
        delay: props.delay,
        type: 'captureSelectedArea',
        selectionDimensions,
      });
      props?.reset();
    };

    // Attach event listeners
    const overlayCurrent = overlayRef.current;
    overlayCurrent.addEventListener('mousedown', startSelection);
    overlayCurrent.addEventListener('mousemove', updateSelection);
    window.addEventListener('mouseup', completeSelection);

    return () => {
      // Cleanup event listeners
      overlayCurrent.removeEventListener('mousedown', startSelection);
      overlayCurrent.removeEventListener('mousemove', updateSelection);
      window.removeEventListener('mouseup', completeSelection);
    };
  }, [startPosition, selectionDimensions]); // Dependencies include states that are read and updated

  return (
    <div ref={overlayRef} className={style.overlay}>
      {isSelectingRef.current && (
        <div
          style={{
            left: `${selectionDimensions.x}px`,
            top: `${selectionDimensions.y}px`,
            width: `${selectionDimensions.width}px`,
            height: `${selectionDimensions.height}px`,
            backgroundColor: '#0719522e', // Green background
            border: '2px dashed white', // White dashed border
            position: 'absolute',
            pointerEvents: 'none', // Ignore the selection box in event capturing
          }}
        ></div>
      )}
    </div>
  );
}

export default ScreenshotSelection;
