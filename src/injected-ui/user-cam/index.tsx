// import { useEffect, useState, useRef } from "react";

// const index = () => {
//   const [stream, setStream] = useState<MediaStream | null>(null);
//   const videoRef = useRef<HTMLVideoElement | null>(null);
//   const [isConnected, setIsConnected] = useState(false);

//   useEffect(() => {
//     // Set up direct access to the camera in the UI context
//     async function setupCamera() {
//       try {
//         // Request camera access directly in this context
//         const mediaStream = await navigator.mediaDevices.getUserMedia({
//           video: true,
//         });

//         // Set the stream to state and video element
//         setStream(mediaStream);
//         if (videoRef.current) {
//           videoRef.current.srcObject = mediaStream;
//         }
//         setIsConnected(true);
//       } catch (error) {
//         console.error("Error accessing camera:", error);
//         setIsConnected(false);
//       }
//     }

//     setupCamera();

//     // Clean up function to stop the stream when component unmounts
//     return () => {
//       if (stream) {
//         stream.getTracks().forEach((track) => track.stop());
//       }
//     };
//   }, []);

//   return (
//     <div
//       style={{
//         width: 180,
//         height: 180,
//         borderRadius: "50%",
//         overflow: "hidden",
//         position: "relative",
//         backgroundColor: "#f0f0f0",
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         boxShadow: "0 0 10px rgba(0,0,0,0.2)",
//       }}
//     >
//       {!isConnected && (
//         <div style={{ textAlign: "center", padding: "10px" }}>
//           Camera not connected
//         </div>
//       )}

// <video
//   ref={videoRef}
//   autoPlay
//   playsInline
//   muted
//   style={{
//     width: "100%",
//     height: "100%",
//     objectFit: "cover",
//     display: isConnected ? "block" : "none",
//   }}
// />
//     </div>
//   );
// };

// export default index;

// VideoStream.jsx
import React, { useEffect, useRef, useState } from "react";

const extensionId = chrome.runtime.id;
const cameraIframeSrc = `chrome-extension://${extensionId}/bubble.html`;

const index = () => {
  return (
    <>
      <iframe
        src={cameraIframeSrc}
        width="180"
        height="180"
        style={{ border: "none", borderRadius: "50%" }}
        title="MyIframe"
        allow="camera; microphone; display-capture"

      />
    </>
  );
  const videoRef = useRef(null);
  const [isStreaming, setIsStreaming] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const tryRef = useRef(null);

  const base64ToBlobUrl = (base64: string, mimeType = "video/webm") => {
    const byteCharacters = atob(base64.split(",")[1]); // Extract base64 data
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });
    return URL.createObjectURL(blob);
  };

  // useEffect(() => {
  //   // Set up listener for incoming video data
  //   startStream();
  //   const handleVideoData = (message) => {
  //     if (message.action === "videoData" && videoRef.current) {
  //       // Update video source with incoming data
  //       videoRef.current.src = message.data;
  //     }
  //   };

  //   // Add listener for extension messages
  //   if (window.chrome && chrome.runtime) {
  //     chrome.runtime.onMessage.addListener(handleVideoData);
  //   }

  //   return () => {
  //     // Clean up listener when component unmounts
  //     if (window.chrome && chrome.runtime) {
  //       chrome.runtime.onMessage.removeListener(handleVideoData);
  //     }
  //   };
  // }, []);

  // const startStream = () => {
  //   if (window.chrome && chrome.runtime) {
  //     chrome.runtime.sendMessage({ action: "startStream" });
  //     setIsStreaming(true);
  //   }
  // };

  // const stopStream = () => {
  //   if (window.chrome && chrome.runtime) {
  //     chrome.runtime.sendMessage({ action: "stopStream" });
  //     setIsStreaming(false);
  //   }
  // };

  // useEffect(() => {
  //   // Listen for incoming video data
  //   const handleCameraData = (message) => {
  //     // console.log('message: ', message);
  //     if (message.data && message.action === "cameraStreamData") {
  //       if (videoRef.current) {
  //         videoRef.current.src = message.data;
  //         videoRef.current.load();
  //         videoRef.current
  //           .play()
  //           .catch((err) => console.error("Error playing video:", err));
  //       }
  //     }
  //     console.log("videoRef: ", videoRef.current);
  //   };

  //   // Add listener
  //   chrome.runtime.onMessage.addListener(handleCameraData);

  //   // Clean up
  //   return () => {
  //     chrome.runtime.onMessage.removeListener(handleCameraData);
  //   };
  // }, []);

  function base64ToBlob(base64, mimeType = "video/mp4") {
    const byteCharacters = atob(base64.split(",")[1]); // Remove metadata
    const byteArrays = [];

    for (let i = 0; i < byteCharacters.length; i += 512) {
      const slice = byteCharacters.slice(i, i + 512);
      const byteNumbers = new Array(slice.length);

      for (let j = 0; j < slice.length; j++) {
        byteNumbers[j] = slice.charCodeAt(j);
      }

      byteArrays.push(new Uint8Array(byteNumbers));
    }

    return new Blob(byteArrays, { type: mimeType });
  }

  useEffect(() => {
    let lastUpdateTime = 0;
    const UPDATE_INTERVAL = 100;

    const handleCameraData = async (message) => {
      if (message.data && message.action === "cameraStreamData") {
        const now = Date.now();
        if (now - lastUpdateTime < UPDATE_INTERVAL) return;
        lastUpdateTime = now;

        // if (!message.data.startsWith("data:video/")) {
        //   console.error("Invalid data format:", message.data.substring(0, 50));
        //   return;
        // }

        if (videoRef.current) {
          console.log("Received video frame");

          console.log("message.data: ", message.data);
          console.log("message.dataTYPE: ", typeof message.data);
          // const blob = base64ToBlob(message.data);
          // console.log("blob: ", blob);
          // const blobURL = URL.createObjectURL(blob);
          // const blobURL = base64ToBlobUrl(message.data);
          // console.log("blobURL: ", blobURL);
          // videoRef.current.src = blobURL;
          console.log("videoRef: ", videoRef);
          tryRef.current = message.data;
          videoRef?.current?.play().catch(console.error);

          // tryRef.current.src = blobURL;
          // tryRef.current.srcObject = blobURL;
          // videoRef.current.play();

          // const blob = new Blob(message.data, { type: "video/webm" });

          // // Convert blob to data URL
          // const reader = new FileReader();
          // reader.readAsDataURL(blob);

          //         var video = document.getElementById("video");
          // var binaryString = atob(message.data);
          // var blob = new Blob([binaryString], {type: "video/mp4"}); // Replace "video/mp4" with the type MIME of your video
          // videoRef.current.srcObject = URL.createObjectURL(blob);

          // const videoURL = URL.createObjectURL(blob); // Create Blob URL
          //   document.getElementById("video").src = videoURL; // Set video source

          // const blob = base64ToBlob(message.data);
          // if (!blob) return;

          // const arrayBuffer = await blob.arrayBuffer();

          // const mediaSource = new MediaSource();
          // const objectURL = URL.createObjectURL(mediaSource);
          // videoRef.current.src = objectURL; // ✅ Assign URL, NOT srcObject

          // mediaSource.addEventListener("sourceopen", () => {
          //   const sourceBuffer = mediaSource.addSourceBuffer("video/webm; codecs=vp8");
          //   sourceBuffer.appendBuffer(new Uint8Array(arrayBuffer));
          // });
        }
      }
    };

    chrome.runtime.onMessage.addListener(handleCameraData);

    return () => {
      chrome.runtime.onMessage.removeListener(handleCameraData);
      // if (videoRef.current && videoRef.current.src.startsWith("blob:")) {
      //   URL.revokeObjectURL(videoRef.current.src);
      // }
    };
  }, []);

  console.log("tryRef.current: ", tryRef.current);
  return (
    <div>
      {/* <video
        ref={videoRef}
        // src={videoRef?.current?.src}
        autoPlay
        playsInline
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
        }}
      /> */}

      <video
        ref={videoRef}
        autoPlay
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
        }}
        // onLoadedMetadata={handleMetadataLoaded}
        // onDurationChange={handleDurationChange}
        // onClick={togglePlayPause}
        // onEnded={() => {
        //   setIsPlaying(false);
        // }}
      >
        {}
        <source src={tryRef.current} type="video/mp4" />
      </video>

      {/* <div>
        {!isStreaming ? (
          <button onClick={startStream}>Start Stream</button>
        ) : (
          <button onClick={stopStream}>Stop Stream</button>
        )}
      </div> */}
    </div>
  );
};

export default index;
