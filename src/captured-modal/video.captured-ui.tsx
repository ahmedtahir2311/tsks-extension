// Video preview inside the modal

import { useEffect, useMemo, useRef, useState } from 'react';

import { Trimmer } from '../components';
import DotLoader from '../components/dot-loader';

import PlayIcon from '../assets/icons/play-icon';
import PauseIcon from '../assets/icons/pause-icon';
import { Scissors, SquarePlay } from 'lucide-react';

const DB_NAME = 'VideoRecordingDB';
const DB_VERSION = 1;
const STORE_NAME = 'videoChunks';
let db;

function CapturedVideo({ playingVideoRef }) {
  const videoRef = useRef(null);
  const blobUrlRef = useRef<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    const fetchVideo = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const chunks = await getAllChunks();
        console.log('chunks', chunks);

        if (!chunks || (chunks as BlobPart[])?.length === 0) {
          throw new Error('No video chunks found in IndexedDB');
        }

        // Create Blob directly - NO base64 conversion!
        const blob = new Blob(chunks as BlobPart[], { type: 'video/webm' });

        // Create object URL - this is INSTANT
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

    // Cleanup: Revoke object URL when component unmounts
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isLoading && videoUrl) {
      const playPromise = videoRef.current?.play();

      if (playPromise !== undefined) {
        playPromise.catch(() => {
          /* Ignore potential error */
        });
      }
    }
  }, [videoUrl, isLoading]);

  useEffect(() => {
    playingVideoRef.current = videoRef.current;
  }, [videoRef]);

  const handleMetadataLoaded = (event) => {
    const videoDuration = event.target.duration;
    if (videoDuration === Infinity) {
      // Attempt to force the browser to seek to trigger a correct duration update
      setTimeout(() => {
        event.target.currentTime = Number.MAX_SAFE_INTEGER;
      }, 100);
    } else {
      setInitialDuration(videoDuration);
      setDuration(videoDuration);
    }
  };

  const handleDurationChange = (event) => {
    if (event.target.duration !== Infinity) {
      setInitialDuration(event.target.duration);
      setDuration(event.target.duration);
    }
  };

  const togglePlayPause = () => {
    const videoEl = videoRef.current;
    if (videoEl.paused) {
      videoEl.play();
      setIsPlaying(true);
    } else {
      videoEl.pause();
      setIsPlaying(false);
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
              objectFit: 'cover',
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

// Initialize IndexedDB
async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

async function getAllChunks() {
  return new Promise((resolve, reject) => {
    initDB().then(() => {
      if (!db) {
        console.log('db not initialized');
        reject(new Error('Database not initialized'));
        return;
      }
      console.log('db', db);

      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        // Sort by id to maintain order
        const chunks = request.result
          .sort((a, b) => a.id - b.id)
          .map((item) => item.data);
        resolve(chunks);
      };
      request.onerror = () => reject(request.error);

      // Close connection when transaction completes
      transaction.oncomplete = () => {
        db?.close();
        db = null;
      };
      transaction.onerror = () => {
        db?.close();
        db = null;
      };
    });
  });
}
