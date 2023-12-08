import React, { useEffect, useRef } from "react";
import rrwebPlayer from "rrweb-player";

import style from "./style.module.scss";

const RrWebVideoPlayer = ({ data }) => {
  const playerContainerRef = useRef(null);

  const playTrimmedVideo = () => {
    if (data.length >= 2) {
      //   const trimmedEvents = dataRef.current.filter((event) => {
      //     const eventTime =
      //       (event.timestamp - dataRef.current[0].timestamp) / 1000;
      //     return eventTime >= trimStart && eventTime <= trimEnd;
      //   });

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
          events: data,
          showWarning: false,
          showDebug: false,
          blockClass: "honestplayer",
          mouseTail: false,
          //   showController: false,
        },
      });

      const rrPlayerElement = container.querySelector(".rr-player");
      if (rrPlayerElement) {
        rrPlayerElement.style.boxShadow = "none";
      }
    } else {
      console.error("Not enough data to replay.");
    }
  };
  useEffect(() => {
    playTrimmedVideo();
  }, []);

  return (
    <div className={style.mainWrapper}>
      <div className={style.rrPlayerRef} ref={playerContainerRef}></div>
    </div>
  );
};

export default RrWebVideoPlayer;
