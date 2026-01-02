// Video preview inside the modal

import { useEffect, useMemo, useRef, useState } from 'react';

import { Trimmer } from '../components';
import DotLoader from '../components/dot-loader';

import PlayIcon from '../assets/icons/play-icon';
import PauseIcon from '../assets/icons/pause-icon';
import { Scissors, SquarePlay } from 'lucide-react';
import { indexedDBService } from '../background/services/indexeddb';

function CapturedVideo({ playingVideoRef }) {
  const videoRef = useRef(null);
  const blobUrlRef = useRef<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    const fetchVideo = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const chunks = await indexedDBService.getAllChunks();
        console.log('chunks', chunks);

        if (!chunks || chunks.length === 0) {
          throw new Error('No video Found');
        }

        const blob = new Blob(chunks, { type: 'video/webm' });
        const blobUrl = URL.createObjectURL(blob);
        console.log('blobUrl', blobUrl);

        blobUrlRef.current = blobUrl;
        setVideoUrl(blobUrl);
        setIsLoading(false);
      } catch (err) {
        console.error('Failed to load video from IndexedDB:', err);
        setError(err instanceof Error ? err.message : 'Failed to load video');
        setIsLoading(false);
      }
    };
    fetchVideo();

    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    playingVideoRef.current = videoRef.current;
  }, [videoRef]);

  const handleMetadataLoaded = (event) => {
    const videoDuration = event.target.duration;
    if (videoDuration === Infinity) {
      setTimeout(() => {
        event.target.currentTime = Number.MAX_SAFE_INTEGER;
      }, 100);
    } else {
      setInitialDuration(videoDuration);
      setDuration(videoDuration);
      
      event.target.currentTime = 0;
      
      const playPromise = event.target.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          console.warn('Auto-play was prevented:', error);
        });
      }
    }
  };

  const handleDurationChange = (event) => {
    if (event.target.duration !== Infinity) {
      setInitialDuration(event.target.duration);
      setDuration(event.target.duration);
      
      event.target.currentTime = 0;
      
      const playPromise = event.target.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          console.warn('Auto-play was prevented:', error);
        });
      }
    }
  };

  const togglePlayPause = () => {
    const videoEl = videoRef.current;
    if (videoEl.paused) {
      if (videoEl.currentTime >= videoEl.duration - 0.1) {
        videoEl.currentTime = 0;
      }
      videoEl.play();
    } else {
      videoEl.pause();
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
      <div className={'videoContainer'}>
        {isLoading ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              gap: '16px',
            }}
          >
            <DotLoader dotsColor="#6366f1" />
            <p
              style={{
                color: '#666',
                fontSize: '14px',
                margin: 0,
              }}
            >
              Loading video...
            </p>
          </div>
        ) : error ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              gap: '16px',
              padding: '20px',
            }}
          >
            <p
              style={{
                color: '#ef4444',
                fontSize: '14px',
                margin: 0,
                textAlign: 'center',
              }}
            >
              {error}
            </p>
          </div>
        ) : (
          <video
            ref={videoRef}
            src={videoUrl || undefined}
            onLoadedMetadata={handleMetadataLoaded}
            onDurationChange={handleDurationChange}
            onClick={togglePlayPause}
            onPlay={() => {
              setIsPlaying(true);
            }}
            onPause={() => {
              setIsPlaying(false);
            }}
            onEnded={() => {
              setIsPlaying(false);
            }}
            onError={(e) => {
              console.error('Video error:', e);
              console.error('Video error details:', videoRef.current?.error);
            }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
            }}
            preload="metadata"
          />
        )}
      </div>
      <div
        style={{
          padding: '0px 20px',
          position: 'relative',
          bottom: '20px',
        }}
      >
        <div className="durationPillContainer">
          <div className="durationPill">
            <SquarePlay size={12} />

            <p className={'duration'}>{`${parseInt(
              videoRef?.current?.duration
            )} seconds`}</p>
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
          <button onClick={togglePlayPause} className={'btnClass'}>
            {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
          </button>
          <Trimmer
            duration={initialDuration}
            videoRef={videoRef}
            onTrimUpdate={onTrimming}
            currentTime={videoRef?.current?.currentTime || 0}
            updateCurrentTime={(time) => {
              videoRef.current.currentTime = time;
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
