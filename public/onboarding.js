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

    moveToNextStep({
      progressFill,
      grantBtn,
      pinBtn,
      arrowLeft,
      arrowRight,
      isDenied: false,
    });
    stream.getTracks().forEach((track) => track.stop());
  } catch (error) {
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

  grantBtn.addEventListener("click", requestPermissions);

  const skipButton = document.getElementById("skip-button");
  const pinBtn = document.getElementById("pin-btn");
  const goToChromeStore = () => {
    const storeUrl = "https://www.crosscheck.cloud";
    window.open(storeUrl, "_self");
  };
  skipButton.addEventListener("click", goToChromeStore);
  const continueToLastStep = () => {
    const progressFill = document.getElementById("progress-fill");
    const pinBtn = document.getElementById("pin-btn");
    const arrowRight = document.getElementById("arrow-right");
    const skipButton = document.getElementById("skip-button");
    const middleLine = document.getElementById("middle-line");
    const hooray = document.getElementById("hooray");
    progressFill.style.width = "100%";
    progressFill.style.borderTopRightRadius = "5px";
    progressFill.style.borderBottomRightRadius = "5px";
    middleLine.style.display = "block";
    hooray.style.display = "block";
    pinBtn.style.display = "none";
    arrowRight.style.display = "none";
    skipButton.innerHTML = "Complete Setup & Continue";
    skipButton.style.background = "#E25E3E";
    skipButton.style.color = "#fff";
    skipButton.style.width = "300px";
    skipButton.style.borderColor = "#E25E3E";

    // Update click handler to go to Chrome Store
    skipButton.removeEventListener("click", goToChromeStore);
    skipButton.addEventListener("click", goToChromeStore);
  };
  pinBtn.addEventListener("click", continueToLastStep);
});
