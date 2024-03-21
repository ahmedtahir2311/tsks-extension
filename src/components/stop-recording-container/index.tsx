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
    audioPermission: boolean
}

const StopRecording = ({ handleStopRecording, isRecording, setAudioPermission, audioPermission }: StopRecordingProps) => {
    const [elapsedTime, setElapsedTime] = useState(0);

    useEffect(() => {
        let timer: NodeJS.Timeout;

        if (isRecording) {

            timer = setInterval(() => {
                setElapsedTime(prevElapsedTime => prevElapsedTime + 1);
            }, 1000);
        } else {
            clearInterval(timer);
            setElapsedTime(elapsedTime);
        }

        return () => {
            clearInterval(timer);
        };
    }, [isRecording]);

    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
        const remainingSeconds = (seconds % 60).toString().padStart(2, '0');
        return `${minutes}:${remainingSeconds}`;
    }
    return (
        <div style={{ height: '100vh', maxWidth: '1920px', width: '100%' }}>
            <Draggable
                handle=".drag-handle"
                bounds="parent"
            >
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
        </div>
    );
};

export default StopRecording;
