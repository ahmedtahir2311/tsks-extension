document.addEventListener("DOMContentLoaded", () => {
  const video = document.getElementById("video-stream");
  const loading = document.getElementById("loading");
  const error = document.getElementById("error");

  // Listen for messages from parent window (using postMessage)
  window.addEventListener("message", (event) => {
    console.log("[video-bubble] Received message:", event.data);

    if (event.data.target === "video-bubble") {
      const message = event.data;
      
      switch (message.type) {
        case "load-video":
          console.log("[video-bubble] Loading video:", message.streamUrl);
          loadVideo(message.streamUrl);
          break;

        case "update-time":
          if (video && !isNaN(message.time)) {
            video.currentTime = message.time;
          }
          break;

        case "play":
          if (video) {
            video.play();
          }
          break;

        case "pause":
          if (video) {
            video.pause();
          }
          break;

        default:
          console.log("[video-bubble] Unknown message type:", message.type);
      }
    }
  });

  function loadVideo(streamUrl) {
    try {
      loading.style.display = "block";
      error.style.display = "none";

      if (!streamUrl) {
        throw new Error("No stream URL provided");
      }

      // Set the video source
      video.src = streamUrl;

      video.onloadedmetadata = () => {
        console.log("[video-bubble] Video metadata loaded");
        loading.style.display = "none";
        
        // Notify parent window about video ready
        window.parent.postMessage({
          type: "video-ready",
          duration: video.duration
        }, "*");
      };

      video.onerror = (e) => {
        console.error("[video-bubble] Video error:", e);
        loading.style.display = "none";
        error.style.display = "block";
        error.textContent = "Failed to load video";
      };

      // Auto-play the video
      video.play().catch(err => {
        console.warn("[video-bubble] Auto-play prevented:", err);
        loading.style.display = "none";
      });

    } catch (error) {
      console.error("[video-bubble] Error loading video:", error);
      loading.style.display = "none";
      error.style.display = "block";
      error.textContent = error.message;
    }
  }

  // Send current time updates to parent window
  video.addEventListener("timeupdate", () => {
    window.parent.postMessage({
      type: "video-time-update",
      currentTime: video.currentTime,
      duration: video.duration
    }, "*");
  });

  video.addEventListener("play", () => {
    window.parent.postMessage({
      type: "video-play",
    }, "*");
  });

  video.addEventListener("pause", () => {
    window.parent.postMessage({
      type: "video-pause",
    }, "*");
  });

  video.addEventListener("ended", () => {
    window.parent.postMessage({
      type: "video-ended",
    }, "*");
  });
});

