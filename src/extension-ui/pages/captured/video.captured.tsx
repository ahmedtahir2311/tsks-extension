import { useEffect, useRef, useState } from 'react';

import PlayIcon from '../../../assets/icons/play-icon';

import style from './captured.module.scss';
import { indexedDBService } from '../../../background/services/indexeddb';
import DotLoader from '../../../components/dot-loader';

const CapturedVideo = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const blobUrlRef = useRef<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [duration, setDuration] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchVideo = async () => {
      setIsLoading(true);

      try {
        const chunks = await indexedDBService.getAllChunks();
        console.log('chunks', chunks);

        if (!chunks || chunks.length === 0) {
          throw new Error('No video chunks found in IndexedDB');
        }

        // Create Blob directly - NO base64 conversion!
        const blob = new Blob(chunks, { type: 'video/webm' });

        // Create object URL - this is INSTANT
        const blobUrl = URL.createObjectURL(blob);
        console.log('blobUrl', blobUrl);

        blobUrlRef.current = blobUrl;
        setVideoUrl(blobUrl);
      } catch (err) {
        console.error('Failed to load video from IndexedDB:', err);
      } finally {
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

  const handleMetadataLoaded = (
    event: React.SyntheticEvent<HTMLVideoElement>
  ) => {
    const video = event.target as HTMLVideoElement;
    const videoDuration = video.duration;
    if (videoDuration === Infinity) {
      setTimeout(() => {
        video.currentTime = Number.MAX_SAFE_INTEGER;
      }, 100);
    } else {
      setDuration(videoDuration);
    }
  };

  const handleDurationChange = (
    event: React.SyntheticEvent<HTMLVideoElement>
  ) => {
    const video = event.target as HTMLVideoElement;
    if (video.duration !== Infinity) {
      setDuration(video.duration);
    }
  };

  return (
    <div className={style.main}>
      <p className={style.text}>Video Recorded</p>
      {isLoading ? (
        <div className={style.loadingContainer}>
          <DotLoader dotsColor="#e25e3e" />
        </div>
      ) : (
        <div className={style.videoContainer}>
          <div
            className={style.previewContainer}
            style={{
              position: 'relative',
              cursor: 'pointer',
              borderRadius: '10px',
              width: '350px',
              height: '200px',
              overflow: 'hidden',
              background: '#f1f0f0',
            }}
          >
            <video
              ref={videoRef}
              src={videoUrl}
              onLoadedMetadata={handleMetadataLoaded}
              onDurationChange={handleDurationChange}
              preload="metadata"
              muted
            >
              <source src={videoUrl} type="video/mp4" />
            </video>
          </div>

          <p className={style.duration}>
            <div className={style.play}>
              <PlayIcon />
            </div>
            {duration ? duration.toFixed(2) : '0.00'}s
          </p>
        </div>
      )}
    </div>
  );
};

export default CapturedVideo;
