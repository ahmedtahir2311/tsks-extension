import { useEffect, useRef, useState } from 'react';
import BaseTrimmer from '../base-trimmer/index.js';
import RRWebPlayer from '../rrweb-player/index.js';
import { VideoPlayerEnum } from '../../enums/VideoPlayer.enum.js';
import getBlobDuration from 'get-blob-duration'
import style from './style.module.scss'
import { ModeEnum } from '../../enums/ModeEnums.enum.js';
import TestVideo from '../../assets/videos/dummyVideo.mp4'

interface BasePlayerProps {
    source: any;
    type: VideoPlayerEnum;
}

const BasePlayer = ({ source, type }: BasePlayerProps) => {
    const videoRef = useRef<any>(null);

    const [timestamps, setTimestamps] = useState<number[]>([]);
    const [startHead, setStartHead] = useState<number | null>(null);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [startTime, setStartTime] = useState<string | number>(0);
    const [endTime, setEndTime] = useState<string | number>(0);
    const [videoDuration, setVideoDuration] = useState<number>(0);
    const [endHead, setEndHead] = useState<number>(0);
    const [currentTime, setCurrentTime] = useState<number>(0);
    const [newStartTime, setNewStartTime] = useState<number>(0)
    const [newEndTime, setNewEndTime] = useState<number>(0)
    const [newCurrentTime, setNewCurrentTime] = useState(null)
    const [playHead, setPlayHead] = useState<number | null>(null);
    useEffect(() => {
        if (type === VideoPlayerEnum.INSTANT_REPLAY) {
            const timestampsArray: number[] = source.map((item) => item.timestamp);
            setTimestamps(timestampsArray);
        }
    }, []);

    useEffect(() => {
        if (type === VideoPlayerEnum.INSTANT_REPLAY) {
            setStartTime(new Date(timestamps[0]) as any);
            setEndTime(new Date(timestamps[timestamps.length - 1]) as any);
        }
    }, [timestamps]);

    const handleChange = (values) => {
        if (type === VideoPlayerEnum.INSTANT_REPLAY) {
            setStartHead(values[0] - timestamps[0]);
        } else if (type === VideoPlayerEnum.VIDEO) {
            const newStartTime = Math.round(values[0]);
            const newEndTime = Math.round(values[1]);
            const duration = newEndTime - newStartTime;
            setNewStartTime(newStartTime)
            setNewEndTime(newEndTime)
            setVideoDuration(duration);
            // const video = videoRef.current;
            // video.currentTime = newStartTime;
        }
    };

    const handlePlayHead = (val) => {
        if (type === VideoPlayerEnum.INSTANT_REPLAY) {
            setPlayHead(val - timestamps[0]);
        } else if (type === VideoPlayerEnum.VIDEO) {
            const newStartTime = Math.round(val);
            const video = videoRef.current;
            video.currentTime = newStartTime;
        }
    }

    const togglePlay = () => {
        const video = videoRef.current;
        if (type === VideoPlayerEnum.INSTANT_REPLAY) {
            setIsPlaying(!isPlaying);
        } else if (type === VideoPlayerEnum.VIDEO) {
            if (video.paused) {
                video.play().catch(error => {
                    console.error('Error playing video:', error);
                });
                setIsPlaying(true);
            } else {
                video.pause();
                setIsPlaying(false);
            }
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
        if (type === VideoPlayerEnum.VIDEO) {
            const video = videoRef.current;
            const handleTimeUpdate = () => {
                const currentTime = video.currentTime;
                const totalDuration = video.duration;
                if (totalDuration > 0 && video.currentTime) {

                    const currentTimePercentage = (currentTime / totalDuration) * 100;
                    setCurrentTime(currentTimePercentage);

                }

                // if (newEndTime && currentTime >= newEndTime) {
                //     // video.currentTime = newStartTime;
                //     setIsPlaying(false)
                //     video.pause();
                // }
            };
            video.addEventListener('timeupdate', handleTimeUpdate);
            return () => {
                video.removeEventListener('timeupdate', handleTimeUpdate);
            };
        }
    }, [newEndTime, isPlaying, newStartTime]);

    const onDurationChange = (val: number) => console.log("yup")

    const getCurrentTime = (time) => setNewCurrentTime(time)


    useEffect(() => {
        console.log("yeeeehhhhhhhhhhhawwwwwwwwwww", source)
    }, [source])

    return (
        <>
            <div className={style.heightClass}>
                {Boolean(type === VideoPlayerEnum.INSTANT_REPLAY) ? (
                    <div className={style.playerDiv}>
                        <RRWebPlayer
                            setIsPlaying={setIsPlaying}
                            instantReplayCurrentTime={getCurrentTime}
                            events={source}
                            isPlaying={isPlaying}
                            startHead={startHead ? startHead : new Date(timestamps[0]).getMilliseconds()}
                            endHead={endHead}
                            playHead={playHead ? playHead : new Date(timestamps[0]).getMilliseconds()}
                        />
                    </div>
                ) : (
                    <div className={style.videoClass}>
                        <video
                            ref={videoRef}
                            onLoadedMetadata={handleMetadataLoaded}
                        >
                            <source src={Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI) ? TestVideo : source} />
                        </video>
                    </div>
                )}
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
                    currentTime={newCurrentTime ? newCurrentTime : currentTime}
                />
                {/* <p>{currentTime}</p> */}
            </div>
        </>
    );
};

export default BasePlayer;
