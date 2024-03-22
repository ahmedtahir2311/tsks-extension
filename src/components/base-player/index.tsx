import { useEffect, useRef, useState } from 'react';
import BaseTrimmer from '../base-trimmer/index.js';
import { VideoPlayerEnum } from '../../enums/VideoPlayer.enum.js';
import getBlobDuration from 'get-blob-duration'
import style from './style.module.scss'
import { ModeEnum } from '../../enums/ModeEnums.enum.js';
import TestVideo from '../../assets/videos/dummyVideo.mp4'

interface BasePlayerProps {
    source: any;
    type: VideoPlayerEnum;
    onTrimChange?: (vals: any) => {}
}

const BasePlayer = ({ source, type, onTrimChange }: BasePlayerProps) => {
    const videoRef = useRef<any>(null);

    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [startTime, setStartTime] = useState<string | number>(0);
    const [endTime, setEndTime] = useState<string | number>(0);
    const [videoDuration, setVideoDuration] = useState<number>(0);
    const [currentTime, setCurrentTime] = useState<number>(0);
    const [newStartTime, setNewStartTime] = useState<number>(0)
    const [newEndTime, setNewEndTime] = useState<number>(0)

    const handleChange = (values) => {
        const newStartTime = Math.round(values[0]);
        const newEndTime = Math.round(values[1]);
        const duration = newEndTime - newStartTime;
        setNewStartTime(newStartTime)
        setNewEndTime(newEndTime)
        setVideoDuration(duration);
        onTrimChange([newStartTime, newEndTime])
    };

    const handlePlayHead = (val) => {
        const newStartTime = Math.round(val);
        const video = videoRef.current;
        video.currentTime = newStartTime;
    }

    const togglePlay = () => {
        const video = videoRef.current;
        if (video.paused) {
            video.play().catch(error => {
                console.error('Error playing video:', error);
            });
            setIsPlaying(true);
        } else {
            video.pause();
            setIsPlaying(false);
        }
    };

    const handleMetadataLoaded = async () => {
        const duration = await getBlobDuration(source)
        setVideoDuration(duration);
        if (type === VideoPlayerEnum.VIDEO) {
            setStartTime(0);
            setEndTime(duration);
        }
    };

    useEffect(() => {
        const video = videoRef.current;
        const handleTimeUpdate = () => {
            const currentTime = video.currentTime;
            if (videoDuration > 0 && video.currentTime) {
                const currentTimePercentage = (currentTime / videoDuration) * 100;
                setCurrentTime(currentTimePercentage);

            }

        };
        video.addEventListener('timeupdate', handleTimeUpdate);
        return () => {
            video.removeEventListener('timeupdate', handleTimeUpdate);
        };
    }, [newEndTime, isPlaying, newStartTime]);

    const onDurationChange = (val: number) => console.log("yup")

    return (
        <>
            <div className={style.heightClass}>
                {Boolean(type === VideoPlayerEnum.VIDEO) && <div className={style.videoClass}>
                    <video
                        ref={videoRef}
                        onLoadedMetadata={handleMetadataLoaded}
                    >
                        <source src={Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI) ? TestVideo : source} />
                    </video>
                </div>
                }
                <BaseTrimmer
                    startTime={startTime as any}
                    endTime={endTime as any}
                    onChange={handleChange}
                    playPause={togglePlay}
                    setIsPlaying={setIsPlaying}
                    isPlaying={isPlaying}
                    videoLength={videoDuration ? videoDuration : null}
                    onDurationchange={onDurationChange}
                    playHeadChange={handlePlayHead}
                    currentTime={currentTime}
                />
            </div>
        </>
    );
};

export default BasePlayer;
