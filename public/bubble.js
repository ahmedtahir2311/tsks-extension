document.addEventListener("DOMContentLoaded", () => {
  const video = document.getElementById("camera-feed");

  chrome.runtime.onMessage.addListener(
    async (message, sender, sendResponse) => {
      if (message.target === "bubble") {
        switch (message.type) {
          case "turn-off-cam":
            if (video?.srcObject) {
              video.srcObject.getTracks().forEach((track) => track.stop());
              video.srcObject = null;
            }
            break;
          case "turn-on-cam":
            (async () => {
              try {
                const stream = await navigator.mediaDevices.getUserMedia({
                  video: true,
                });
                video.srcObject = stream;
                sendResponse({ camStatus: true });
              } catch (err) {
                sendResponse({ error: "Camera access denied" });
              }
            })();
            return true;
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
              }
            })();
            return true;
          default:
            return true;
        }
      }
    }
  );
});
