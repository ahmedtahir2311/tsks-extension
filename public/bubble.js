chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target === "bubble") {
    switch (message.type) {
      case "turn-off-cam":
        const video = document.getElementById("camera-feed");
        if (video?.srcObject) {
          video.srcObject.getTracks().forEach((track) => track.stop());
          video.srcObject = null;
        }
        break;

      default:
        return true;
    }
  }
});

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
