// MAIN POPUP FILE
import {
  startFullScreenRecording,
  startScreenRecording,
} from "../../../common";

import ScreenRecordingIcon from "../../../assets/icons/screen-recording.svg";

import style from "./screen-recording.module.scss";
import MicOffIcon from "../../../assets/icons/mic-off-icon";
import { useEffect, useState } from "react";
import MicOnIcon from "../../../assets/icons/mic-icon";
import Tooltip from "../../../components/tooltip";
import CamOnIcon from "../../../assets/icons/cam-on-icon";
import CamOfIcon from "../../../assets/icons/cam-of-icon";
import store from "../../../store/store";
import { toggleCam } from "../../../store/actions";

const Index = ({ isSelecting }) => {
  const [audioPermission, setAudioPermission] = useState(false);
  const [videoPermission, setVideoPermission] = useState(false);
  const [enableAudio, setEnableAudio] = useState(false);
  const [enableVideo, setEnableVideo] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const checkMediaPermissions = async () => {
    try {
      // Check if we can access microphone by trying to get user media
      // This is more reliable than navigator.permissions for extensions
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: false 
      });
      
      console.log("audio permission granted", stream);
      // If we get here, audio permission is granted
      setAudioPermission(true);
      
      // Stop the stream immediately since we were just checking permission
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      // Permission denied or not available
      setAudioPermission(false);
    }

    try {
      // Check camera permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: false 
      });
      
      // If we get here, video permission is granted
      setVideoPermission(true);
      
      // Stop the stream immediately since we were just checking permission
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      // Permission denied or not available
      setVideoPermission(false);
    }

    setPermissionsLoaded(true);
  };

  useEffect(() => {
    // First try the permissions API as fallback, then use getUserMedia for actual check
    const checkPermissions = async () => {
      // Try permissions API first (might not work in all contexts)
      console.log("checkPermissions inside");
      try {
        const audioResult = await navigator.permissions.query({ name: "microphone" as PermissionName });
        const videoResult = await navigator.permissions.query({ name: "camera" as PermissionName });
        console.log("audioResult", audioResult);
        console.log("videoResult", videoResult);
        if (audioResult.state === "granted") {
          setAudioPermission(true);
        }
        if (videoResult.state === "granted") {
          setVideoPermission(true);
        }
        
        setPermissionsLoaded(true);
      } catch (error) {
        // Permissions API might not be available, fallback to getUserMedia check
        await checkMediaPermissions();
      }
    };

    console.log("checkPermissions");
    checkPermissions();
  }, []);

  const handleTabRecording = () => {
    startScreenRecording({ enableAudio, showCam: enableVideo });
    window.close();
  };

  const handleFullScreenRecording = () => {
    startFullScreenRecording({ enableAudio, showCam: enableVideo });
    window.close();
  };

  return (
    <div className={`${style.dottedLine} ${isSelecting && style.disabled}`}>
      <div className={style.titleContainer}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <img src={ScreenRecordingIcon} />
          <p>Screen Recording</p>
        </div>

        <div style={{ display: "flex", gap: "10px", marginRight: "10px" }}>
          <div
            style={{
              cursor: "pointer",
              display: isSelecting ? "none" : "block",
            }}
            onClick={async () => {
              if (!audioPermission) {
                // Try to request permission directly first
                try {
                  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                  stream.getTracks().forEach(track => track.stop());
                  setAudioPermission(true);
                  setEnableAudio(true);
                } catch (error) {
                  // If direct request fails, redirect to permissions page
                  chrome.tabs.create({
                    url: chrome.runtime.getURL("permissions.html"),
                  });
                }
              } else {
                setEnableAudio(!enableAudio);
              }
            }}
          >
            <Tooltip text={audioPermission && enableAudio ? "Mute" : "Unmute"}>
              {audioPermission && enableAudio ? <MicOnIcon isWhite={false} strokeWidth="1.5" /> : <MicOffIcon color="black" strokeWidth="1.5" />}
            </Tooltip>
          </div>
          <div
            style={{
              cursor: "pointer",
              display: isSelecting ? "none" : "block",
            }}
            role="button"
            onClick={async () => {
              if (!videoPermission) {
                // Try to request permission directly first
                try {
                  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                  stream.getTracks().forEach(track => track.stop());
                  setVideoPermission(true);
                  setEnableVideo(true);
                  store.dispatch(toggleCam(true));
                } catch (error) {
                  // If direct request fails, redirect to permissions page
                  chrome.tabs.create({
                    url: chrome.runtime.getURL("videoPermission.html"),
                  });
                }
              } else {
                setEnableVideo((prev) => !prev);
                store.dispatch(toggleCam(!enableVideo));
              }
            }}
          >
            <Tooltip
              text={
                videoPermission && enableVideo ? "Turn off Cam" : "Turn On Cam"
              }
            >
              {videoPermission && enableVideo ? (
                <CamOnIcon color={"black"} strokeWidth="1.5" size={"24"} />
              ) : (
                <CamOfIcon color="black" strokeWidth="1.5" size={"24"} />
              )}
            </Tooltip>
          </div>
        </div>
      </div>
      <div className={style.buttonsGroup}>
        <button className={style.button} onClick={handleTabRecording}>
          Current Tab
        </button>
        <button
          className={style.button}
          style={{
            borderLeft: "1px solid #2A2C33",
          }}
          onClick={handleFullScreenRecording}
        >
          Full Screen
        </button>
      </div>
    </div>
  );
};

export default Index;
