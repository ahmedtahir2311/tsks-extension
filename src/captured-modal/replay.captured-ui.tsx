// Instant replay video in modal

import { useEffect, useMemo, useRef, useState } from 'react';
import rrwebPlayer from 'rrweb-player';

import '../assets/extension-main.css';
import PlayIcon from '../assets/icons/play-icon';
import PauseIcon from '../assets/icons/pause-icon';

import Trimmer from '../components/trimmer';
import { reduxStore } from '../utils/redux-store.util';
import { Scissors, SquarePlay } from 'lucide-react';

function VideoUI({ events, playingVideoRef }) {
  const playerRef = useRef(null);
  const rrwebPlayerInstance = useRef(null); // Holds the rrweb player instance

  const [currentTime, setCurrentTime] = useState(0);

  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (playerRef.current && !rrwebPlayerInstance.current) {
      const parsedEvents = JSON.parse(events);
      
      rrwebPlayerInstance.current = new rrwebPlayer({
        target: playerRef.current, // customizable root element
        props: {
          events: parsedEvents,
          showController: false,
          mouseTail: false,
          autoPlay: false,
          UNSAFE_replayCanvas: true,
          skipInactive: false,
          triggerFocus: false,
          insertStyleRules: [
            'img { display: block !important; }',
          ],
        },
      });

      const handleTimeUpdate = (time) => {
        setCurrentTime(time.payload / 1000);
        const totalTime = rrwebPlayerInstance.current.getMetaData().totalTime;
        if (time.payload >= totalTime) {
          rrwebPlayerInstance.current.pause();
          setIsPlaying(false);
        }
      };

      const handleStart = () => {
        setIsPlaying(true);
      };

      const handlePause = () => {
        setIsPlaying(false);
      };

      rrwebPlayerInstance.current.addEventListener(
        'ui-update-current-time',
        handleTimeUpdate
      );
      
      rrwebPlayerInstance.current.addEventListener('start', handleStart);
      rrwebPlayerInstance.current.addEventListener('pause', handlePause);

      const metaData = rrwebPlayerInstance.current.getMetaData();
      setDuration(metaData.totalTime / 1000);
      setInitialDuration(metaData.totalTime / 1000);
      reduxStore.dispatch({
        type: 'instantStartEndTime',
        payload: { startTime: metaData.startTime, endTime: metaData.endTime },
      });
    }
    return () => {
      if (rrwebPlayerInstance.current) {
        rrwebPlayerInstance.current.pause();
        rrwebPlayerInstance.current = null;
      }
    };
  }, [events]);

  useEffect(() => {
    playingVideoRef.current = rrwebPlayerInstance.current;
  }, [rrwebPlayerInstance]);

  const onTrimming = (newDuration) => {
    setDuration(newDuration);
  };

  const durationTime = useMemo(
    () => formatTime(duration.toFixed(2)),
    [duration]
  );

  return (
    <>
      <div className={'videoContainer instantVideoContainer'}>
        <div ref={playerRef} className={'rrwebPlayer'} />
      </div>
      <div
        style={{
          padding: '0px 20px',
          position: 'relative',
          bottom: '20px',
        }}
        className="playerControls"
      >
        <div className="durationPillContainer">
          <div className="durationPill">
            <SquarePlay size={12} />

            <p className={'duration'}>{`${parseFloat(
              initialDuration.toString()
            ).toFixed(1)} seconds`}</p>
          </div>
          <div
            className="durationPill"
            style={{
              background: '#FFD7D7',
            }}
          >
            <Scissors size={12} />

            <p className={'duration'}>{durationTime}</p>
          </div>
        </div>
        <div className={'flexClass'}>
          <button
            onClick={() => {
              if (isPlaying) {
                rrwebPlayerInstance.current.pause();
              } else {
                rrwebPlayerInstance.current.play();
              }
            }}
            className={'btnClass'}
          >
            {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
          </button>
          <Trimmer
            duration={initialDuration}
            videoRef={rrwebPlayerInstance}
            onTrimUpdate={onTrimming}
            currentTime={currentTime}
            updateCurrentTime={(time) => {
              const wasPlaying = isPlaying;
              rrwebPlayerInstance.current?.goto(time * 1000, false);
              if (wasPlaying) {
                setTimeout(() => {
                  rrwebPlayerInstance.current?.play();
                }, 50);
              }
            }}
            type="instantReplay"
          />
        </div>
      </div>
    </>
  );
}

export default VideoUI;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes === 0) return `${remainingSeconds.toFixed(1)} seconds`;
  return `${minutes} minutes ${remainingSeconds.toFixed(1)} seconds`;
}
