import { useEffect, useState } from "react";

// Custom hook for managing trim handles
export default function useTrimHandles(progressBarRef, onTrimUpdate) {
  const [trim, setTrim] = useState({ start: 0, end: 100 });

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

  useEffect(() => {
    onTrimUpdate(trim);
  }, [trim]);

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

  return { trim, handleMouseDown };
}
