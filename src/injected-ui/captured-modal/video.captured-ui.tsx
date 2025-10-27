// Video preview inside the modal
// This component displays video using an iframe approach similar to bubble.html
// The video stream is sent to video-bubble.html iframe which displays the video
// This allows for efficient streaming without sending chunks through Redux

import { useEffect, useMemo, useRef, useState } from "react";

import { Trimmer } from "../../components";

import PlayIcon from "../../assets/icons/play-icon";
import PauseIcon from "../../assets/icons/pause-icon";
import { Scissors, SquarePlay } from "lucide-react";

const extensionId = chrome.runtime.id;
const videoBubbleSrc = `chrome-extension://${extensionId}/video-bubble.html`;

function CapturedVideo({ videoUrl, playingVideoRef   }) {
  const videoRef = useRef(null);
  const iframeRef = useRef(null);

  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  // Listen for messages from iframe via postMessage
  useEffect(() => {
    const handleMessage = (event) => {
      const message = event.data;
      if (message.type === "video-ready") {
        setInitialDuration(message.duration);
        setDuration(message.duration);
        setIframeLoaded(true);
      } else if (message.type === "video-time-update") {
        setDuration(message.duration - message.currentTime);
        // Update playingVideoRef for trimmer
        if (playingVideoRef.current) {
          playingVideoRef.current.currentTime = message.currentTime;
        }
      } else if (message.type === "video-play") {
        setIsPlaying(true);
      } else if (message.type === "video-pause") {
        setIsPlaying(false);
      } else if (message.type === "video-ended") {
        setIsPlaying(false);
      }
    };

    window.addEventListener("message", handleMessage);

    // Send video URL to iframe when it's ready
    const sendVideoToIframe = () => {
      if (iframeRef.current && iframeRef.current.contentWindow && videoUrl) {
        try {
          iframeRef.current.contentWindow.postMessage({
            target: "video-bubble",
            type: "load-video",
            streamUrl: videoUrl
          }, "*");
        } catch (error) {
          console.error("Error sending video to iframe:", error);
        }
      }
    };

    // Wait for iframe to load, then send video URL
    const iframe = iframeRef.current;
    if (iframe) {
      iframe.onload = () => {
        setTimeout(sendVideoToIframe, 100);
      };
    }

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [videoUrl]);

  useEffect(() => {
    playingVideoRef.current = {
      // Proxy methods to control video through iframe
      play: () => {
        if (iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage({
            target: "video-bubble",
            type: "play"
          }, "*");
        }
      },
      pause: () => {
        if (iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage({
            target: "video-bubble",
            type: "pause"
          }, "*");
        }
      },
      currentTime: 0, // Will be updated via messages
      duration: duration
    };
  }, [iframeRef, duration]);


  // Video metadata handling is now done by the iframe
  // The iframe sends video-ready message when metadata is loaded

  const togglePlayPause = () => {
    if (isPlaying) {
      // Pause
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage({
          target: "video-bubble",
          type: "pause"
        }, "*");
      }
      setIsPlaying(false);
    } else {
      // Play
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage({
          target: "video-bubble",
          type: "play"
        }, "*");
      }
      setIsPlaying(true);
    }
  };

  const onTrimming = (newDuration) => {
    setDuration(newDuration);
  };

  const durationTime = useMemo(
    () => formatTime(duration.toFixed(2)),
    [duration]
  );

  return (
    <>
      <div className={"videoContainer"}>
        {/* 
          Video is displayed in an iframe (video-bubble.html)
          Similar to how bubble.html displays camera feed
          The iframe receives the stream URL and displays it
        */}
        showing
        <iframe
          ref={iframeRef}
          src={videoBubbleSrc}
          style={{
            width: "100%",
            height: "100%",
            border: "none",
          }}
          allow="autoplay; fullscreen"
        />
      </div>
      <div
        style={{
          padding: "0px 20px",
          position: "relative",
          bottom: "20px",
        }}
      >
        <div className="durationPillContainer">
          <div className="durationPill">
            <SquarePlay size={12} />

            <p className={"duration"}>{`${parseInt(
              videoRef?.current?.duration
            )} seconds`}</p>
          </div>
          <div
            className="durationPill"
            style={{
              background: "#FFD7D7",
            }}
          >
            <Scissors size={12} />

            <p className={"duration"}>{durationTime}</p>
          </div>
        </div>
        <div className={"flexClass"}>
          <button onClick={togglePlayPause} className={"btnClass"}>
            {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
          </button>
          <Trimmer
            duration={initialDuration}
            videoRef={videoRef}
            onTrimUpdate={onTrimming}
            currentTime={playingVideoRef?.current?.currentTime || 0}
            updateCurrentTime={(time) => {
              if (iframeRef.current?.contentWindow) {
                iframeRef.current.contentWindow.postMessage({
                  target: "video-bubble",
                  type: "update-time",
                  time: time
                }, "*");
              }
            }}
            type="video"
          />
        </div>
      </div>
    </>
  );
}

export default CapturedVideo;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes === 0) return `${remainingSeconds.toFixed(1)} seconds`;
  return `${minutes} minutes ${remainingSeconds.toFixed(1)} seconds`;
}
