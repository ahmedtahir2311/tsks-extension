chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.target === "bubble") {
    const video = document.getElementById("camera-feed");
    switch (message.type) {
      case "turn-off-cam":
        if (video?.srcObject) {
          video.srcObject.getTracks().forEach((track) => track.stop());
          video.srcObject = null;
        }
        break;
      case "turn-on-cam":
        const videoElement = document.getElementById("camera-feed");
        if (videoElement && !videoElement.srcObject) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({
              video: true,
            });
            videoElement.srcObject = stream;
          } catch (err) {
            console.error("Camera access error:", err);
          }
        }
        break;
      // case "toggle-cam":
      //   if (video?.srcObject) {
      //     video.srcObject.getTracks().forEach((track) => track.stop());
      //     video.srcObject = null;
      //     sendResponse({ camStatus: false });
      //     return true; // Required for async sendResponse
      //   } else {
      //     try {
      //       const stream = await navigator.mediaDevices.getUserMedia({
      //         video: true,
      //       });
      //       video.srcObject = stream;
      //       sendResponse({ camStatus: true });
      //     } catch (err) {
      //       console.error("Camera access error:", err);
      //     }
      //     return true; // Required for async sendResponse
      //   }
      //   break;
      // case "toggle-cam":
      //   toggleCam(sendResponse);
      //   return true; // Required to keep sendResponse valid for async calls

      case "toggle-cam":
        (async () => {
          if (video?.srcObject) {
            video.srcObject.getTracks().forEach((track) => track.stop());
            video.srcObject = null;
            sendResponse({ camStatus: false });
          } else {
            try {
              const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
              });
              video.srcObject = stream;
              sendResponse({ camStatus: true });
            } catch (err) {
              console.error("Camera access error:", err);
              sendResponse({ error: "Camera access denied" });
            }
            sendResponse({ camStatus: true });

          }
        })();
        return true; // 🔥 Keeps sendResponse alive for async response
      default:
        return true;
    }
  }
});

const toggleCam = async (sendResponse) => {
  const video = document.getElementById("camera-feed");

  if (video?.srcObject) {
    video.srcObject.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
    sendResponse({ camStatus: false });
  } else {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      video.srcObject = stream;
      sendResponse({ camStatus: true });
    } catch (err) {
      console.error("Camera access error:", err);
      sendResponse({ camStatus: false });
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const video = document.getElementById("camera-feed");
  const overlay = document.getElementById("overlay");
  let streamActive = false;

  async function toggleVideo() {
    if (streamActive) {
      video.srcObject.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
      streamActive = false;
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        video.srcObject = stream;
        streamActive = true;
      } catch (err) {
        console.error("Camera access error:", err);
      }
    }
  }

  overlay.addEventListener("click", toggleVideo);

  toggleVideo();
});
