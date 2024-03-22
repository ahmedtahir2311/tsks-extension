import React, { useRef, useState, useEffect } from "react";
import PlayIcon from "../../assets/icons/play-icon";
import PauseIcon from "../../assets/icons/pause-icon";
import style from "./style.module.scss";

interface BaseTrimmerProps {
    startTime: string;
    endTime: string;
    onChange: (newValues: number[]) => void;
    playHeadChange: (newValues: number) => void;
    playPause: () => void;
    setIsPlaying: (val) => void;
    isPlaying: boolean;
    videoLength?: number | null;
    onDurationchange?: (value: number) => void;
    currentTime: number;
}

const BaseTrimmer: React.FC<BaseTrimmerProps> = ({
    startTime,
    endTime,
    onChange,
    playPause,
    isPlaying,
    videoLength,
    onDurationchange,
    currentTime,
    setIsPlaying,
    playHeadChange
}) => {
    const progressRef = useRef<HTMLDivElement>(null);
    const leftCircleRef = useRef<HTMLDivElement>(null);
    const rightCircleRef = useRef<HTMLDivElement>(null);
    const playheadRef = useRef<HTMLDivElement>(null);
    const dottedLineRef = useRef<HTMLDivElement>(null);
    const startTimestamp = new Date(startTime).getTime();
    const endTimestamp = new Date(endTime).getTime();
    const totalDuration = endTimestamp - startTimestamp;

    const [leftCirclePosition, setLeftCirclePosition] = useState<number>(0);
    const [rightCirclePosition, setRightCirclePosition] = useState<number>(100);
    const [totalDurationTime, setTotalDurationTime] = useState<string>("");
    const [isDraggingLeft, setIsDraggingLeft] = useState<boolean>(false);
    const [isDraggingRight, setIsDraggingRight] = useState<boolean>(false);
    const [isDraggingPlayhead, setIsDraggingPlayhead] = useState<boolean>(
        false
    );
    const [isTimelineDragged, setIsTimelineDragged] = useState<boolean>(false);
    const [playheadPosition, setPlayheadPosition] = useState<number>(0);

    useEffect(() => {
        Boolean(isDraggingLeft || isDraggingRight || isDraggingPlayhead) &&
            setIsTimelineDragged(true);
    }, [isDraggingLeft, isDraggingRight, isDraggingPlayhead]);

    useEffect(() => {
        document.addEventListener("mousemove", handleMouseMove);
        return () => {
            document.removeEventListener("mousemove", handleMouseMove);
        };
    }, [isDraggingLeft, isDraggingRight, isDraggingPlayhead]);

    useEffect(() => {
        document.addEventListener("mouseup", handleMouseUp);
        return () => {
            document.removeEventListener("mouseup", handleMouseUp);
        };
    }, []);

    useEffect(() => {
        const durationInSeconds = Math.round(
            (totalDuration * (rightCirclePosition - leftCirclePosition)) / 100 / 1000
        );
        let durationString: string;
        if (!!videoLength) {
            if (videoLength >= 60) {
                const minutes = Math.floor(videoLength / 60);
                const seconds = videoLength % 60;
                durationString = `${minutes} minutes ${Math.round(seconds)} seconds`;
            } else {
                durationString = `${videoLength} seconds`;
            }
        } else {
            if (durationInSeconds >= 60) {
                const minutes = Math.floor(durationInSeconds / 60);
                const seconds = durationInSeconds % 60;
                durationString = `${minutes} minutes ${seconds} seconds`;
            } else {
                durationString = `${durationInSeconds} seconds`;
            }
        }

        onDurationchange(durationInSeconds);
        setTotalDurationTime(durationString);

    }, [rightCirclePosition, leftCirclePosition, totalDuration, videoLength]);

    const handleMouseMove = (e: MouseEvent) => {
        const progressRect = progressRef.current?.getBoundingClientRect();
        if (!progressRect) return;

        const clickX = e.clientX - progressRect.left;
        let newTime = (clickX / progressRect.width) * totalDuration;
        newTime = Math.max(0, Math.min(newTime, totalDuration));

        if (isDraggingLeft) {
            let newLeftPosition = (newTime / totalDuration) * 100;
            newLeftPosition = Math.min(newLeftPosition, rightCirclePosition);
            setLeftCirclePosition(newLeftPosition);
            onChange([
                startTimestamp + (newLeftPosition / 100) * totalDuration,
                startTimestamp + (rightCirclePosition / 100) * totalDuration,
            ]);
        } else if (isDraggingRight) {
            let newRightPosition = (newTime / totalDuration) * 100;
            newRightPosition = Math.max(newRightPosition, leftCirclePosition);
            setRightCirclePosition(newRightPosition);
            onChange([
                startTimestamp + (leftCirclePosition / 100) * totalDuration,
                startTimestamp + (newRightPosition / 100) * totalDuration,
            ]);
        } else if (isDraggingPlayhead) {
            const newPlayheadPosition = totalDuration > 0 ? (newTime / totalDuration) * 100 : 0;;
            setPlayheadPosition(newPlayheadPosition);
            playHeadChange(startTimestamp + (newPlayheadPosition / 100) * totalDuration)
        }
    };



    const handleMouseDownLeft = () => setIsDraggingLeft(true);
    const handleMouseDownRight = () => setIsDraggingRight(true);
    const handleMouseUp = () => {
        setIsDraggingLeft(false);
        setIsDraggingRight(false);
        setIsDraggingPlayhead(false);
    };

    useEffect(() => {
        if (currentTime >= 99) {
            setIsPlaying(false);
        }
    }, [currentTime]);

    const [pos, setPos] = useState(0)
    useEffect(() => {
        if (currentTime && isPlaying) {
            setPos(currentTime)
        } else setPos(playheadPosition)
    }, [currentTime, playheadPosition])
    const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const progressRect = progressRef.current?.getBoundingClientRect();
        if (!progressRect) return;

        const clickX = e.clientX - progressRect.left;
        let newTime = (clickX / progressRect.width) * totalDuration;
        newTime = Math.max(0, Math.min(newTime, totalDuration));

        const newPlayheadPosition = totalDuration > 0 ? (newTime / totalDuration) * 100 : 0;
        setPlayheadPosition(newPlayheadPosition);
        playHeadChange(startTimestamp + (newPlayheadPosition / 100) * totalDuration);
    };
    return (
        <div>
            <p className={style.duration}>{totalDurationTime}</p>
            <div className={style.flexClass}>
                <button className={style.btnClass} onClick={playPause}>
                    {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
                </button>
                <div className={style.progress} ref={progressRef} onClick={handleProgressBarClick}>
                    <div
                        className={style.playhead}
                        ref={playheadRef}
                        style={{
                            left: `${pos}%`, // Position the playhead at the beginning of the progress bar
                        }}
                        onMouseDown={() => setIsDraggingPlayhead(true)}
                    />
                    {startTimestamp >= 0 && (
                        <div
                            className={style.absoluteDiv}
                            style={{
                                left: `${(startTimestamp / totalDuration) * 100 || 0}%`,
                                width: `${((endTimestamp - startTimestamp) / totalDuration) * 100 || 0}%`,
                            }}
                        />
                    )}
                    <div
                        ref={dottedLineRef}
                        className={style.dottedDiv}
                        style={{
                            left: `${leftCirclePosition}%`,
                            width: `${rightCirclePosition - leftCirclePosition}%`,
                        }}
                    />
                    <div
                        ref={leftCircleRef}
                        className={style.leftDiv}
                        style={{
                            left: `${leftCirclePosition}%`,
                        }}
                        onMouseDown={handleMouseDownLeft}
                    >
                        <div className={style.leftLine} />
                    </div>
                    <div
                        className={style.leftDiv}
                        ref={rightCircleRef}
                        style={{
                            left: `${rightCirclePosition}%`,
                        }}
                        onMouseDown={handleMouseDownRight}
                    >
                        <div className={style.leftLine} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BaseTrimmer;
