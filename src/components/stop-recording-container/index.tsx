import { useEffect, useState } from 'react';
import DragDropIcon from '../../assets/icons/drag-drop-icon';
import MicOffIcon from '../../assets/icons/mic-off-icon';
import PausePurpleIcon from '../../assets/icons/pause-purple-icon';
import StopRedIcon from '../../assets/icons/stop-red-icon';
import style from '../../injected-ui/app.module.scss';
import Draggable from 'react-draggable';

interface StopRecordingProps {
    handleStopRecording?: () => void;
    isRecording?: boolean;
    setAudioPermission: (val: boolean) => void;
    audioPermission: boolean;
}

const StopRecording = ({ handleStopRecording, isRecording, setAudioPermission, audioPermission }: StopRecordingProps) => {
    const [elapsedTime, setElapsedTime] = useState<number>(() => {
        const storedStartTime = localStorage.getItem('startTime');
        if (storedStartTime) {
            const startTime = parseInt(storedStartTime, 10);
            const refreshDuration = Date.now() - startTime;
            return refreshDuration >= 0 ? refreshDuration / 1000 : 0;
        }
        return 0;
    });

    useEffect(() => {
        let timer: NodeJS.Timeout;

        if (isRecording) {
            const startTime = Date.now() - elapsedTime * 1000;
            localStorage.setItem('startTime', startTime.toString());
            timer = setInterval(() => {
                setElapsedTime(prevElapsedTime => prevElapsedTime + 1);
            }, 1000);
        } else {
            clearInterval(timer);
        }

        return () => {
            clearInterval(timer);
        };
    }, [isRecording]);

    useEffect(() => {
        return () => {
            localStorage.removeItem('startTime');
        };
    }, []);

    function formatTime(seconds: number) {
        const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
        const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, '0');
        return `${minutes}:${remainingSeconds}`;
    }
    return (
        <Draggable handle=".drag-handle" >
            <div className={style.is_recording_container}>
                <div className={`${style.recording_icons} drag-handle ${style.drag_icon}`}>
                    <DragDropIcon />
                </div>
                <div className={style.recording_icons}>
                    <PausePurpleIcon />
                </div>
                <div className={style.recording_icons} onClick={handleStopRecording}>
                    <StopRedIcon />
                </div>
                <div className={style.recording_icons}>{formatTime(elapsedTime)}</div>
                <div className={style.straightLine}></div>
                <div className={style.recording_icons} onClick={() => setAudioPermission(!audioPermission)}>
                    <MicOffIcon audioPermission={audioPermission} />
                </div>
            </div>
        </Draggable>
    );
};

export default StopRecording;
