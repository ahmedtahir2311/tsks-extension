document.addEventListener("DOMContentLoaded", () => {
  const video = document.getElementById("camera-feed");

  navigator.mediaDevices
    .getUserMedia({ video: true })
    .then((stream) => {
      video.srcObject = stream;
    //   video.src = stream;
    })
    .catch((err) => console.error("Camera access error:", err));
});
