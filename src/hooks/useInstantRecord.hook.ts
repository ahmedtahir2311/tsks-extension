import { useEffect, useRef, useState } from "react";
import { record } from "rrweb";
import rrwebPlayer from "rrweb-player";
import "rrweb-player/dist/style.css";

import { sendInstantRecordEvent } from "../common";

export const useInstantRecord = () => {
  const isMounted = useRef(true);
  const playerRef = useRef(null);
  const playerContainerRef = useRef(null);

  const dataRef = useRef([]);
  const [isRecording, setIsRecording] = useState(false);

  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(120000);

  const startInstantReplayRecording = () => {
    setIsRecording(true);
    const stopRecording = record({
      emit(event) {
        if (isMounted.current) {
          //   console.log(event);
          dataRef.current.push({
            ...event,
            createdAt: new Date().toISOString(),
          });
          sendInstantRecordEvent({
            ...event,
          });
        }
      },
    });

    return () => {
      isMounted.current = false;
      stopRecording();
    };
  };

  const playTrimmedVideo = (containerRef, props = {}) => {
    if (dataRef.current.length >= 2) {
      const trimmedEvents = dataRef.current.filter((event) => {
        const eventTime =
          (event.timestamp - dataRef.current[0].timestamp) / 1000;
        return eventTime >= trimStart && eventTime <= trimEnd;
      });

      // Clear the container before creating a new player
      const container = playerContainerRef.current;
      if (container) {
        while (container.firstChild) {
          container.removeChild(container.firstChild);
        }
      }

      new rrwebPlayer({
        target: containerRef,
        props: {
          width: 400,
          height: 400,
          events: trimmedEvents,
          //   showController: false,
          ...props,
        },
      });
    } else {
      console.error("Not enough data to replay.");
    }
  };

  return {
    startInstantReplayRecording,
    playTrimmedVideo,
    dataRef,
    isRecording,
  };
};
