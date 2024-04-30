import { useEffect, useRef, useState } from "react";
import style from "./screenshot-selection.module.scss";
import { screenshotAction } from "../../common";
import CountDown from "../../components/countdown";
import { reduxStore } from "../../utils/redux-store.util";
import { STORE_CAPTURING_STATE } from "../../store/actions";

function ScreenshotSelection(props) {
  const overlayRef = useRef(null);
  const isSelectingRef = useRef(false); // Ref to track isSelecting state
  const [pointerEvents, setPointerEvents] = useState<"auto" | "none">("auto");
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

    const completeSelection = async () => {
      if (!isSelectingRef.current) return; // Check ref to ensure we were selecting
      isSelectingRef.current = false; // Update ref on mouseup
      // Use the selection dimensions as needed;

      //storing Capturing State
      await reduxStore.dispatch({
        type: STORE_CAPTURING_STATE,
        payload: {
          isSelecting: false,
          isDelayed: true,
          isCaptured: false,
          delay: props.delay,
          type: "Screenshot",
          capturedUrl: "",
        },
      });
      screenshotAction({
        delay: props.delay,
        type: "captureSelectedArea",
        selectionDimensions,
      });
      setPointerEvents("none");
      setTimeout(() => {
        props.reset();
      }, props.delay * 1000);
    };

    // Attach event listeners
    const overlayCurrent = overlayRef.current;
    overlayCurrent.addEventListener("mousedown", startSelection);
    overlayCurrent.addEventListener("mousemove", updateSelection);
    window.addEventListener("mouseup", completeSelection);

    return () => {
      // Cleanup event listeners
      overlayCurrent?.removeEventListener("mousedown", startSelection);
      overlayCurrent?.removeEventListener("mousemove", updateSelection);
      window?.removeEventListener("mouseup", completeSelection);
    };
  }, [startPosition, selectionDimensions]); // Dependencies include states that are read and updated

  return (
    <>
      <div ref={overlayRef} className={style.overlay} style={{ pointerEvents }}>
        <div
          style={{
            position: "absolute",
            top: `${selectionDimensions.y}px`, // Adjust position to compensate for border
            left: `${selectionDimensions.x}px`, // Adjust position to compensate for border
            width: `${selectionDimensions.width}px`, // Subtract border width to maintain selection size
            height: `${selectionDimensions.height}px`, // Subtract border height to maintain selection size
            border: `${2.5}px dashed #E25E3E`,
            boxSizing: "border-box", // Ensure border is included in dimensions
            pointerEvents: "none", // Ensure this doesn't interfere with selection
          }}
        ></div>
        {pointerEvents === "none" && (
          <div
            className={style.timer}
            style={{
              position: "absolute",
              top: `${selectionDimensions.y}px`, // Adjust position to compensate for border
              left: `calc(${selectionDimensions.x}px - 100px)`,
              zIndex: 2,
            }}
          >
            <CountDown delay={props.delay} />
          </div>
        )}
        {isSelectingRef.current && (
          <>
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: `${selectionDimensions.y}px`,
                backgroundColor: "rgba(0, 0, 0, 0.6)",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: `calc(100vh - ${
                  selectionDimensions.y + selectionDimensions.height
                }px)`,
                backgroundColor: "rgba(0, 0, 0, 0.6)",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                top: `${selectionDimensions.y}px`,
                left: 0,
                width: `${selectionDimensions.x}px`,
                height: `${selectionDimensions.height}px`,
                backgroundColor: "rgba(0, 0, 0, 0.6)",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                top: `${selectionDimensions.y}px`,
                right: 0,
                width: `calc(100vw - ${
                  selectionDimensions.x + selectionDimensions.width
                }px)`,
                height: `${selectionDimensions.height}px`,
                backgroundColor: "rgba(0, 0, 0, 0.6)",
              }}
            ></div>
          </>
        )}
      </div>
    </>
  );
}

export default ScreenshotSelection;
