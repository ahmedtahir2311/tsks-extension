import React, { useRef, useState, useEffect } from "react";
import PlayIcon from "../../assets/icons/play-icon"
import PauseIcon from "../../assets/icons/pause-icon"
interface BaseTrimmerProps {
    startTime: string;
    endTime: string;
    onChange: (newValues: number[]) => void;
    playPause: () => void;
    isPlaying: boolean;
    videoLength?: number | null;
    onDurationchange: (value: number) => void
}

const BaseTrimmer: React.FC<BaseTrimmerProps> = ({ startTime, endTime, onChange, playPause, isPlaying, videoLength, onDurationchange }) => {

    const progressRef = useRef<HTMLDivElement>(null);
    const leftCircleRef = useRef<HTMLDivElement>(null);
    const rightCircleRef = useRef<HTMLDivElement>(null);
    const dottedLineRef = useRef<HTMLDivElement>(null);
    const startTimestamp = new Date(startTime).getTime();
    const endTimestamp = new Date(endTime).getTime();
    const totalDuration = endTimestamp - startTimestamp;

    const [leftCirclePosition, setLeftCirclePosition] = useState<number>(0);
    const [rightCirclePosition, setRightCirclePosition] = useState<number>(100);
    const [totalDurationTime, setTotalDurationTime] = useState<string>('');
    const [isDraggingLeft, setIsDraggingLeft] = useState<boolean>(false);
    const [isDraggingRight, setIsDraggingRight] = useState<boolean>(false);
    const [isTimelineDragged, setIsTimelineDragged] = useState<boolean>(false);

    
    useEffect(() => {
        Boolean(isDraggingLeft || isDraggingRight) && setIsTimelineDragged(true);
    }, [isDraggingLeft, isDraggingRight]);
    useEffect(() => {
        Boolean(isDraggingLeft || isDraggingRight) && setIsTimelineDragged(true);
    }, [isDraggingLeft, isDraggingRight]);

    useEffect(() => {
        document.addEventListener("mousemove", handleMouseMove);
        return () => {
            document.removeEventListener("mousemove", handleMouseMove);
        };
    }, [isDraggingLeft, isDraggingRight]);

    useEffect(() => {

        document.addEventListener("mouseup", handleMouseUp);
        return () => {
            document.removeEventListener("mouseup", handleMouseUp);
        };
    }, []);
    useEffect(() => {
        const durationInSeconds = Math.round((totalDuration * (rightCirclePosition - leftCirclePosition) / 100) / 1000);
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

        onDurationchange(durationInSeconds)
        setTotalDurationTime(durationString);
    }, [rightCirclePosition, leftCirclePosition, totalDuration, videoLength]);

    const handleMouseMove = (e: MouseEvent) => {
        const progressRect = progressRef.current?.getBoundingClientRect();
        if (!progressRect) return;

        const clickX = e.clientX - progressRect.left;
        let newTime = (clickX / progressRect.width) * totalDuration;
        newTime = Math.max(0, Math.min(newTime, totalDuration));

        if (isDraggingLeft) {
            const newLeftPosition = totalDuration > 0 ? (newTime / totalDuration) * 100 : 0;
            setLeftCirclePosition(newLeftPosition);
            onChange([startTimestamp + (newLeftPosition / 100) * totalDuration, startTimestamp + (rightCirclePosition / 100) * totalDuration]);
        } else if (isDraggingRight) {
            const newRightPosition = (newTime / totalDuration) * 100;
            setRightCirclePosition(newRightPosition);
            onChange([startTimestamp + (leftCirclePosition / 100) * totalDuration, startTimestamp + (newRightPosition / 100) * totalDuration]);
        }
    };

    const handleMouseDownLeft = () => setIsDraggingLeft(true);
    const handleMouseDownRight = () => setIsDraggingRight(true);
    const handleMouseUp = () => {
        setIsDraggingLeft(false);
        setIsDraggingRight(false);
    };
    return (
        <div>
            <p style={{ textAlign: 'center', width: '100%' }}>{totalDurationTime}</p>
            <div style={{ display: "flex", alignItems: "center" }}>
                <button
                    style={{ background: '#fff', border: 'none', marginRight: '30px', width: '50px' }}
                    onClick={playPause}
                >
                    {/* <img src={isPlaying ? PauseIcon : PlayIcon} alt="ll" height={50} width={50} /> */}
                    {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
                </button>
                <div style={{ position: "relative", width: "100%", height: "40px", backgroundColor: "#b3b3b3", border: '1px solid', borderRadius: '6px' }} ref={progressRef}>
                    {startTimestamp >= 0 && (
                        <div
                            style={{
                                position: "absolute",
                                left: `${(startTimestamp / totalDuration) * 100 || 0}%`,
                                width: `${((endTimestamp - startTimestamp) / totalDuration) * 100 || 0}%`,
                                height: "100%",
                            }}
                        />
                    )}
                    <div
                        ref={dottedLineRef}
                        style={{
                            position: "absolute",
                            left: `${leftCirclePosition}%`,
                            width: `${rightCirclePosition - leftCirclePosition}%`,
                            height: "100%",
                            background: '#fff',
                        }}
                    />

                    <div
                        ref={leftCircleRef}
                        style={{
                            position: "absolute",
                            left: `${leftCirclePosition}%`,
                            transform: "translate(-50%, -50%)",
                            top: "50%",
                            width: "20px",
                            height: "50px",
                            borderRadius: "4px",
                            backgroundColor: "#fff",
                            border: '1px solid black',
                            cursor: "pointer",
                        }}
                        onMouseDown={handleMouseDownLeft}
                    > <div
                            style={{
                                position: "absolute",
                                left: "50%",
                                top: "0",
                                width: "1px",
                                height: "50px",
                                borderLeft: "1px dashed black",
                                transform: "translateX(-50%)",
                            }}
                        /></div>
                    <div
                        ref={rightCircleRef}
                        style={{
                            position: "absolute",
                            left: `${rightCirclePosition}%`,
                            transform: "translate(-50%, -50%)",
                            top: "50%",
                            width: "20px",
                            height: "50px",
                            borderRadius: "4px",
                            backgroundColor: "#fff",
                            border: '1px solid black',
                            cursor: "pointer",
                        }}
                        onMouseDown={handleMouseDownRight}
                    ><div
                            style={{
                                position: "absolute",
                                left: "50%",
                                top: "0",
                                width: "1px",
                                height: "50px",
                                borderLeft: "1px dashed black",
                                transform: "translateX(-50%)",
                            }}
                        /></div>

                </div>
            </div>
        </div>
    );
};

export default BaseTrimmer;
