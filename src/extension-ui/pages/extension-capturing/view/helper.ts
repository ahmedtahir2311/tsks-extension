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
