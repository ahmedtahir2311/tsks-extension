import { useEffect, useState, useRef } from "react";

const index = () => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  console.log('videoRef: ', videoRef);

  useEffect(() => {
    // Request stream from offscreen
    chrome.runtime.sendMessage({ type: "STREAM_READY" });

    // Listen for incoming stream data
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === "start-recording" && message.streamData) {
        navigator.mediaDevices
          .getUserMedia({ video: true, audio: true })
          .then((newStream) => {
            setStream(newStream);
            console.log('newStream: ', newStream);
            if (videoRef.current) videoRef.current.srcObject = newStream;
          })
          .catch((err) => console.error("Error accessing stream:", err));
      }
    });
  }, []);

  return (
    <div>
      Hi this is video
      {/* <video
        ref={videoRef}
        autoPlay
        muted
        style={{
          position: "fixed",
          bottom: "20px",
          left: "20px",
          width: "100px",
          height: "100px",
          borderRadius: "50%",
          border: "2px solid white",
          objectFit: "cover",
        }}
      ></video> */}
    </div>
  );
};

export default index;
