async function moveToNextStep({
  progressFill,
  grantBtn,
  pinBtn,
  arrowLeft,
  arrowRight,
  isDenied,
}) {
  // Permission granted, update progress
  progressFill.style.width = "50%";

  
  if (isDenied) {
      grantBtn.style.display = "block";
      grantBtn.style.cursor = "not-allowed";
    } else {
        grantBtn.style.display = "none";
    }
    pinBtn.style.display = "block";

  // Handle arrows if they exist
  if (arrowLeft) arrowLeft.style.display = "none";
  if (arrowRight) arrowRight.style.display = "block";

  console.log("Permissions granted successfully");
}

// Auto-trigger browser's native permission request for both camera and microphone
async function requestPermissions() {
  const grantBtn = document.getElementById("grant-btn");
  const progressFill = document.getElementById("progress-fill");
  const pinBtn = document.getElementById("pin-btn");
  const arrowLeft = document.getElementById("arrow-left");
  const arrowRight = document.getElementById("arrow-right");

  try {
    grantBtn.textContent = "Requesting...";
    grantBtn.disabled = true;

    // This will trigger the browser's native permission popup for both camera and microphone
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    moveToNextStep({ progressFill, grantBtn, pinBtn, arrowLeft, arrowRight, isDenied: false });
    stream.getTracks().forEach((track) => track.stop());
  } catch (error) {
    console.log("Permission denied or error:", error);
    grantBtn.textContent = "Permission Denied";
    grantBtn.style.background = "#dc3545";
    grantBtn.disabled = false;
    moveToNextStep({
      progressFill,
      grantBtn,
      pinBtn,
      arrowLeft,
      arrowRight,
      isDenied: true,
    });
  }
}


document.addEventListener("DOMContentLoaded", () => {
  const grantBtn = document.getElementById("grant-btn");

  // Auto-trigger permission request after a short delay
  setTimeout(requestPermissions, 500);

  // Handle manual grant button click
  grantBtn.addEventListener("click", requestPermissions);

  // Handle skip button
  const skipButton = document.getElementById("skip-button");
  const pinBtn = document.getElementById("pin-btn");
  const closeTab = () => {
    // Close the current tab
    if (chrome && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.remove(tabs[0].id);
        }
      });
    } else {
      // Fallback for when chrome APIs are not available
      window.close();
    }
  };
  skipButton.addEventListener("click", closeTab);
  pinBtn.addEventListener("click", closeTab);
});
