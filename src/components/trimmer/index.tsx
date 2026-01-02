import { useEffect, useRef } from 'react';

import useTrimHandles from './use-trim-handle';
import { reduxStore } from '../../utils/redux-store.util';

const Trimmer = ({
  duration,
  videoRef,
  onTrimUpdate: secondsUpdateInUIHandler,
  currentTime,
  updateCurrentTime,
  type,
}) => {
  const playheadRef = useRef(null);
  const progressBarRef = useRef(null);

  const { trim, handleMouseDown, onTrimUpdate } =
    useTrimHandles(progressBarRef);

  useEffect(() => {
    duration && onTrimUpdateHandler();
  }, [trim]);

  useEffect(() => {
    if (duration) {
      onTrimUpdate(duration);
      reduxStore.dispatch({ type: 'setDuration', payload: { duration } });
    }
  }, [duration]);

  useEffect(() => {
    const handleTimeUpdate = () => {
      if (!videoRef.current) return;
      let progress =
        ((type === 'video' ? videoRef.current.currentTime : currentTime) /
          duration) *
        100;
      progress = Math.max(0, Math.min(100, progress));
      playheadRef.current.style.width = `${progress}%`;
    };

    if (type === 'video' && videoRef.current) {
      videoRef.current.addEventListener('timeupdate', handleTimeUpdate);
    } else if (videoRef.current) {
      videoRef.current?.addEventListener(
        'ui-update-progress',
        handleTimeUpdate
      );
    }
    return () => {
      if (type === 'video') {
        videoRef?.current?.removeEventListener('timeupdate', handleTimeUpdate);
      }
    };
  }, [videoRef, duration, currentTime]);

  const onTrimUpdateHandler = () => {
    const position = trim.start;
    playheadRef.current.style.left = `${
      playheadRef.current.style.width - position
    }%`;
    if (type === 'video' && videoRef.current) {
      videoRef.current.currentTime = (position / 100) * duration;
    } else {
      updateCurrentTime((position / 100) * duration);
    }
    secondsUpdateInUIHandler(
      (((trim.end || 100) - (position || 0)) * duration) / 100
    );
    onTrimUpdate(duration);
  };

  const onMouseDownPlayhead = () => {
    let wasPlaying = false;
    
    if (type === 'video' && videoRef.current) {
      wasPlaying = !videoRef.current.paused;
      if (wasPlaying) {
        videoRef.current.pause();
      }
    }
    
    const onMouseMove = (e) => {
      const progressBarBounds = progressBarRef.current.getBoundingClientRect();
      let position =
        ((e.clientX - progressBarBounds.left) / progressBarBounds.width) * 100;
      position = Math.max(0, Math.min(100, position));
      if (type === 'video' && videoRef.current) {
        videoRef.current.currentTime = (position / 100) * duration;
      } else {
        updateCurrentTime((position / 100) * duration);
      }
    };

    const onMouseUp = async () => {
      if (type === 'video' && videoRef.current && wasPlaying) {
        try {
          await videoRef.current.play();
        } catch (err) {
          console.warn('Could not resume playback:', err);
        }
      }
      document?.removeEventListener('mousemove', onMouseMove);
      document?.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div className={'videoPlayer'}>
      <div
        className={'progressBar'}
        ref={progressBarRef}
        onClick={async (event) => {
          const progressBarBounds =
            progressBarRef.current.getBoundingClientRect();
          const position =
            ((event.clientX - progressBarBounds.left) /
              progressBarBounds.width) *
            100;
          if (type === 'video' && videoRef.current) {
            const wasPlaying = !videoRef.current.paused;
            videoRef.current.currentTime = (position / 100) * duration;
            if (wasPlaying) {
              try {
                await videoRef.current.play();
              } catch (err) {
                console.warn('Could not resume playback:', err);
              }
            }
          } else {
            updateCurrentTime((position / 100) * duration);
          }
        }}
      >
        <div
          className={'trimmedArea'}
          style={{ left: `${trim.start}%`, width: `${trim.end - trim.start}%` }}
        ></div>
        <div
          className={'playhead'}
          ref={playheadRef}
          onMouseDown={onMouseDownPlayhead}
        ></div>
        <div
          className={`${'trimHandle'} ${'startHandle'}`}
          style={{ left: `calc(${trim.start}% - 10px )` }}
          onMouseDown={handleMouseDown('start')}
        ></div>
        <div
          className={`${'trimHandle'} ${'endHandle'}`}
          style={{ right: `calc(${100 - trim.end}% - 12px)` }}
          onMouseDown={handleMouseDown('end')}
        ></div>
      </div>
    </div>
  );
};

export default Trimmer;
