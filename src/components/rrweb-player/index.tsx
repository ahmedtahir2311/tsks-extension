import React, { useEffect, useRef, useState } from 'react';
import rrwebPlayer from 'rrweb-player';

interface RRWebPlayerProps {
  events: any[];
  isPlaying: boolean;
  startHead?: any;
  endHead?: any;
  instantReplayCurrentTime?: (value: number) => any
  setIsPlaying?: (val) => void
}

const RRWebPlayer: React.FC<RRWebPlayerProps> = ({ events, isPlaying, startHead, endHead, instantReplayCurrentTime, setIsPlaying }) => {
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const [rrwebPlayerInstance, setRRWebPlayerInstance] = useState<rrwebPlayer | null>(null);
  const [tempCurrentTime, setTempCurrentTime] = useState<number>(null)


  useEffect(() => {
    if (events && events.length > 0) {
      const container = playerContainerRef.current;
      if (container) {
        while (container.firstChild) {
          container.removeChild(container.firstChild);
        }
      }

      const playerInstance = new rrwebPlayer({
        target: container as HTMLElement,
        props: {
          events,
          showWarning: false,
          showDebug: false,
          blockClass: 'rr-player',
          mouseTail: false,
          // height: 500,
          // // width: 300,
          autoPlay: false,
          showController: false,

        },
      });


      setTimeout(() => {
        if (isPlaying) {
          setIsPlaying(false)
          playerInstance.pause()
        }
      }, parseInt(endHead))

      const element = document.querySelector('.rr-player') as HTMLElement;

      if (element) {
        element.style.boxShadow = "none"
      }
      setRRWebPlayerInstance(playerInstance);
    }

    return () => {
      const container = playerContainerRef.current;
      if (container) {
        while (container.firstChild) {
          container.removeChild(container.firstChild);
        }
      }
      setRRWebPlayerInstance(null);
    };
  }, [events, startHead, endHead, isPlaying]);


  useEffect(() => {
    if (isPlaying) instantReplayCurrentTime(tempCurrentTime)
  }, [tempCurrentTime])

  useEffect(() => {
    if (rrwebPlayerInstance && isPlaying) {
      rrwebPlayerInstance.addEventListener('ui-update-progress', (event) => {
        const currentTime = (event.payload) * 100;
        setTempCurrentTime(currentTime)
      });
      if (startHead) {
        rrwebPlayerInstance.goto(startHead, true);
      } else {
        rrwebPlayerInstance.goto(0, true);
      }
      // rrwebPlayerInstance.play()
    } else if (rrwebPlayerInstance && !isPlaying) {
      rrwebPlayerInstance.pause()
    }

  }, [isPlaying, startHead, rrwebPlayerInstance]);

  return <div ref={playerContainerRef}></div>;
};

export default RRWebPlayer;
