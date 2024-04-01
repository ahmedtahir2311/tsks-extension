import React, { useRef, useState, useEffect } from 'react';
import PlayIcon from '../../assets/icons/play-icon';
import PauseIcon from '../../assets/icons/pause-icon';
import './style.module.css';

// interface BaseTrimmerProps {
//   startTime: string;
//   endTime: string;
//   onChange: (newValues: number[]) => void;
//   playHeadChange: (newValues: number) => void;
//   playPause: () => void;
//   setIsPlaying: (val) => void;
//   isPlaying: boolean;
//   videoLength?: number | null;
//   onDurationchange?: (value: number) => void;
//   currentTime: number;
// }

const BaseTrimmer: React.FC = (
  {
    // startTime,
    // endTime,
    // onChange,
    // playPause,
    // isPlaying,
    // videoLength,
    // onDurationchange,
    // currentTime,
    // setIsPlaying,
    // playHeadChange,
  }
) => {
  const [progress, setProgress] = useState(50); // Assuming 50% progress for the example

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  // Total duration in seconds for the example
  const totalDuration = 300; // 5 minutes

  return (
    <div className="media-progress-bar">
      <div className="progress-time">
        {formatTime((totalDuration * progress) / 100)}
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={progress}
        className="slider"
        id="myRange"
        // @ts-ignore
        onChange={(e) => setProgress(e.target.value)}
      />
      <div className="total-duration">{formatTime(totalDuration)}</div>
    </div>
  );
};

export default BaseTrimmer;
