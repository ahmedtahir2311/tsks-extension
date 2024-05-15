export const mergeAndOpenInEditor = (imageUrls, setURL) => {
  const loadImage = (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous"; // This might be necessary for loading images from different origins
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  };

  // Load all images
  const imageLoadPromises = imageUrls.map(loadImage);

  Promise.all(imageLoadPromises)
    .then((images) => {
      // Create a canvas
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      // Calculate the total height and maximum width of all images
      let totalHeight = 0;
      let maxWidth = 0;

      images.forEach((img) => {
        totalHeight += img.height;
        maxWidth = Math.max(maxWidth, img.width);
      });

      // Set canvas size
      canvas.width = maxWidth;
      canvas.height = totalHeight;

      // Draw images on the canvas
      let cumulativeHeight = 0;
      images.forEach((img) => {
        ctx.drawImage(img, 0, cumulativeHeight, img.width, img.height);
        cumulativeHeight += img.height;
      });

      // Convert canvas to a data URL
      const mergedImageDataUrl = canvas.toDataURL("image/png");
      // Pass the merged image data URL to the ImageEditor component
      setURL(mergedImageDataUrl);
      // setEditedImage(mergedImageDataUrl);
    })
    .catch((error) => {
      console.error("Failed to load images:", error);
    });
};

export function calculateActiveSeconds(
  startTimeStamp,
  pauseTimestamps,
  resumeTimestamps
) {
  if (!startTimeStamp) {
    return 0;
  }
  // Convert start timestamp to a Date object if it's not already
  const startTime = new Date(startTimeStamp).getTime();

  // Return 0 if the start timestamp is invalid
  if (isNaN(startTime)) {
    return 0;
  }

  let totalPausedTime = 0; // Initialize total paused time
  // Calculate total paused time
  for (let i = 0; i < pauseTimestamps.length; i++) {
    const pauseTime = new Date(pauseTimestamps[i]).getTime();
    // Use the corresponding resume time or the current time if there's no corresponding resume time
    const resumeTime = resumeTimestamps[i]
      ? new Date(resumeTimestamps[i]).getTime()
      : Date.now();

    totalPausedTime += resumeTime - pauseTime; // Accumulate total paused time
  }

  // Calculate the total active time
  const currentTime = Date.now(); // Or replace with an end timestamp if you have one
  const totalActiveTimeInSeconds = Math.round(
    (currentTime - startTime - totalPausedTime) / 1000
  );

  return totalActiveTimeInSeconds;
}
