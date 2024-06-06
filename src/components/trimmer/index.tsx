import { useCallback, useEffect, useRef } from "react";

import useTrimHandles from "./use-trim-handle";
import debounce from "../../utils/debounce-util";
import useCaptured from "../../hooks/use-captured";

const Trimmer = ({
  duration,
  videoRef,
  onTrimUpdate,
  currentTime,
  updateCurrentTime,
  type,
}) => {
  const playheadRef = useRef(null);
  const progressBarRef = useRef(null);
  const { onTrimUpdate: _onTrimBackgroundUpdate } = useCaptured();

  const debounceTrim = useCallback(
    debounce((value, trim, totalDuration) => {
      onTrimUpdate(value);
      const startTime = (trim.start / 100) * totalDuration;
      const endTime = (trim.end / 100) * totalDuration;
      _onTrimBackgroundUpdate(startTime, endTime, value);
    }, 1000),
    [duration]
  );

  const onTrimUpdateHandler = (trim) => {
    const position = trim.start;
    playheadRef.current.style.left = `${position}%`;
    type === "video"
      ? (videoRef.current.currentTime = (position / 100) * duration)
      : updateCurrentTime((position / 100) * duration);
    duration &&
      debounceTrim(
        (((trim.end || 100) - (position || 0)) * duration) / 100,
        trim,
        duration
      );
  };

  const { trim, handleMouseDown } = useTrimHandles(
    progressBarRef,
    onTrimUpdateHandler
  );

  // Update playhead position based on video currentTime
  useEffect(() => {
    const handleTimeUpdate = () => {
      if (!videoRef.current) return;
      let progress =
        ((type === "video" ? videoRef.current.currentTime : currentTime) /
          duration) *
        100;
      progress = Math.max(0, Math.min(100, progress));
      playheadRef.current.style.left = `${progress}%`;
    };

    if (type === "video") {
      videoRef.current.addEventListener("timeupdate", handleTimeUpdate);
    } else {
      videoRef.current?.addEventListener(
        "ui-update-progress",
        handleTimeUpdate
      );
    }
    return () => {
      if (type === "video") {
        videoRef?.current?.removeEventListener("timeupdate", handleTimeUpdate);
      }
    };
  }, [videoRef, duration, currentTime]);

  const onMouseDownPlayhead = () => {
    const onMouseMove = (e) => {
      const progressBarBounds = progressBarRef.current.getBoundingClientRect();
      let position =
        ((e.clientX - progressBarBounds.left) / progressBarBounds.width) * 100;
      position = Math.max(0, Math.min(100, position));
      playheadRef.current.style.left = `${position}%`;
      type === "video"
        ? (videoRef.current.currentTime = (position / 100) * duration)
        : updateCurrentTime((position / 100) * duration);
    };

    const onMouseUp = () => {
      document?.removeEventListener("mousemove", onMouseMove);
      document?.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  return (
    <div className={"videoPlayer"}>
      <div
        className={"progressBar"}
        ref={progressBarRef}
        onClick={(event) => {
          const progressBarBounds =
            progressBarRef.current.getBoundingClientRect();
          const position =
            ((event.clientX - progressBarBounds.left) /
              progressBarBounds.width) *
            100;
          type === "video"
            ? (videoRef.current.currentTime = (position / 100) * duration)
            : updateCurrentTime((position / 100) * duration);
        }}
      >
        <div
          className={"trimmedArea"}
          style={{ left: `${trim.start}%`, width: `${trim.end - trim.start}%` }}
        ></div>
        <div
          className={"playhead"}
          ref={playheadRef}
          onMouseDown={onMouseDownPlayhead}
        ></div>
        <div
          className={`${"trimHandle"} ${"startHandle"}`}
          style={{ left: `calc(${trim.start}% - 10px )` }}
          onMouseDown={handleMouseDown("start")}
        ></div>
        <div
          className={`${"trimHandle"} ${"endHandle"}`}
          style={{ right: `calc(${100 - trim.end}% - 12px)` }}
          onMouseDown={handleMouseDown("end")}
        ></div>
      </div>
    </div>
  );
};

export default Trimmer;
