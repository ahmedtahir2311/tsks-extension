import { useEffect, useRef } from 'react';
import styles from './style.module.scss';
import useTrimHandles from './use-trim-handle';

const Trimmer = ({ duration, videoRef, onTrimUpdate }) => {
  const playheadRef = useRef(null);
  const progressBarRef = useRef(null);
  const { trim, handleMouseDown } = useTrimHandles(
    progressBarRef,
    onTrimUpdate
  );

  // Update playhead position based on video currentTime
  useEffect(() => {
    const handleTimeUpdate = () => {
      if (!videoRef.current) return;
      const progress = (videoRef.current.currentTime / duration) * 100;
      playheadRef.current.style.left = `${progress}%`;
    };

    videoRef.current.addEventListener('timeupdate', handleTimeUpdate);
    return () =>
      videoRef?.current?.removeEventListener('timeupdate', handleTimeUpdate);
  }, [videoRef, duration]);

  const onMouseDownPlayhead = () => {
    const onMouseMove = (e) => {
      const progressBarBounds = progressBarRef.current.getBoundingClientRect();
      const position =
        ((e.clientX - progressBarBounds.left) / progressBarBounds.width) * 100;
      playheadRef.current.style.left = `${position}%`;
      videoRef.current.currentTime = (position / 100) * duration;
    };

    const onMouseUp = () => {
      document?.removeEventListener('mousemove', onMouseMove);
      document?.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div className={styles.videoPlayer}>
      <div
        className={styles.progressBar}
        ref={progressBarRef}
        onClick={(event) => {
          const progressBarBounds =
            progressBarRef.current.getBoundingClientRect();
          const position =
            ((event.clientX - progressBarBounds.left) /
              progressBarBounds.width) *
            100;
          videoRef.current.currentTime = (position / 100) * duration;
        }}
      >
        <div
          className={styles.trimmedArea}
          style={{ left: `${trim.start}%`, width: `${trim.end - trim.start}%` }}
        ></div>
        <div
          className={styles.playhead}
          ref={playheadRef}
          onMouseDown={onMouseDownPlayhead}
        ></div>
        <div
          className={`${styles.trimHandle} ${styles.startHandle}`}
          style={{ left: `calc(${trim.start}% - 10px )` }}
          onMouseDown={handleMouseDown('start')}
        >
          {/* <span /> */}
        </div>
        <div
          className={`${styles.trimHandle} ${styles.endHandle}`}
          style={{ right: `calc(${100 - trim.end}% - 12px)` }}
          onMouseDown={handleMouseDown('end')}
        >
          {/* <span /> */}
        </div>
      </div>
    </div>
  );
};

export default Trimmer;
