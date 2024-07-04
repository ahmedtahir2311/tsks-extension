import { useCallback, useEffect, useRef, useState } from "react";
import { reduxStore } from "../../utils/redux-store.util";
import debounce from "../../utils/debounce-util";

// Custom hook for managing trim handles
export default function useTrimHandles(progressBarRef) {
  const [trim, setTrim] = useState({ start: 0, end: 100 });
  const trimRef = useRef(trim); // useRef to store the latest trim value

  useEffect(() => {
    trimRef.current = trim;
  }, [trim]);

  const updateTrim = (trimType, position) => {
    setTrim((prevTrim) => {
      if (trimType === "start" && position < prevTrim.end && position >= 0) {
        return { ...prevTrim, start: position };
      } else if (
        trimType === "end" &&
        position > prevTrim.start &&
        position <= 100
      ) {
        return { ...prevTrim, end: position };
      }
      return prevTrim;
    });
  };

  const onTrimUpdate = async (duration) => {
    const start = (trimRef.current.start / 100) * duration;
    const end = (trimRef.current.end / 100) * duration;

    const newVideoDuration = end - start;
    await reduxStore.dispatch({
      type: "setTrimValues",
      payload: { start, end, duration: newVideoDuration },
    });
  };

  const onDebouncedTrim = useCallback(
    debounce((duration) => {
      onTrimUpdate(duration);
    }, 1000),
    []
  );

  const handleMouseDown = (trimType) => () => {
    const onMouseMove = (e) => {
      const progressBarBounds = progressBarRef.current.getBoundingClientRect();
      let position =
        ((e.clientX - progressBarBounds.left) / progressBarBounds.width) * 100;
      position = Math.max(0, Math.min(100, position));

      updateTrim(trimType, position);
    };

    const onMouseUp = () => {
      document?.removeEventListener("mousemove", onMouseMove);
      document?.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  return { trim, handleMouseDown, onTrimUpdate: onDebouncedTrim };
}
