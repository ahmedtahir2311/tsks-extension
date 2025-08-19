// Auto-trigger browser's native permission request for both camera and microphone
async function requestPermissions() {
  const grantBtn = document.getElementById("grant-btn");
  const progressFill = document.getElementById("progress-fill");
  const pinBtn = document.getElementById("pin-btn");
  const arrowLeft = document.getElementById("arrow-left");
  const arrowRight = document.getElementById("arrow-right");

  try {
    // Update button to show loading state
    grantBtn.textContent = "Requesting...";
    grantBtn.disabled = true;

    // This will trigger the browser's native permission popup for both camera and microphone
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    // Permission granted, update progress
    progressFill.style.width = "50%";

    grantBtn.style.display = "none";
    pinBtn.style.display = "block";
    
    // Handle arrows if they exist
    if (arrowLeft) arrowLeft.style.display = "none";
    if (arrowRight) arrowRight.style.display = "block";
    
    console.log("Permissions granted successfully");

    // Stop the stream since we only needed it for permission
    stream.getTracks().forEach((track) => track.stop());
  } catch (error) {
    console.log("Permission denied or error:", error);
    grantBtn.textContent = "Permission Denied";
    grantBtn.style.background = "#dc3545";
    grantBtn.disabled = false;
  }
}

// Initialize progress and handle interactions
document.addEventListener("DOMContentLoaded", () => {
  const grantBtn = document.getElementById("grant-btn");
  const progressFill = document.getElementById("progress-fill");

  // Set initial progress to 0% (step 1 not completed)
  // progressFill.style.width = "0%";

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