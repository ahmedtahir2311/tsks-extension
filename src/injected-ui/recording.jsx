import React, { useState, useEffect, useRef } from "react";
import { record } from "rrweb";
import rrwebPlayer from "rrweb-player";
import "rrweb-player/dist/style.css";

function Recording() {
  const isMounted = useRef(true);
  const playerRef = useRef(null);
  const playerContainerRef = useRef(null);

  const dataRef = useRef([]);
  const [isRecording, setIsRecording] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(3000);

  const startRecording = () => {
    setIsRecording(true);
    const stopRecording = record({
      emit(event) {
        if (isMounted.current) {
          dataRef.current.push(event);
        }
      },
    });

    return () => {
      isMounted.current = false;
      stopRecording();
    };
  };

  const playTrimmedVideo = () => {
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
        target: container,
        props: {
          width: 400,
          height: 400,
          events: trimmedEvents,
          //   showController: false,
        },
      });
    } else {
      console.error("Not enough data to replay.");
    }
  };

  useEffect(() => {
    if (isRecording) {
      startRecording();
    }
  }, [isRecording]);

  return (
    <div className="App" style={{ width: "100vw", height: "100vh" }}>
      <h1>Session Replay Extension</h1>
      <button onClick={() => setIsRecording(!isRecording)}>
        {isRecording ? "Stop Recording" : "Start Recording"}
      </button>
      <div>
        <label>
          Trim Start:
          <input
            type="range"
            min="0"
            max="30"
            value={trimStart}
            onChange={(e) => setTrimStart(Number(e.target.value))}
          />
          {trimStart} seconds
        </label>
      </div>
      <div>
        <label>
          Trim End:
          <input
            type="range"
            min="0"
            max="30"
            value={trimEnd}
            onChange={(e) => setTrimEnd(Number(e.target.value))}
          />
          {trimEnd} seconds
        </label>
      </div>
      <button onClick={playTrimmedVideo}>Play Trimmed Video</button>
      <div
        ref={playerContainerRef}
        style={{ width: "400px", height: "400px", marginLeft: "300px" }}
      ></div>
    </div>
  );
}

export default Recording;
