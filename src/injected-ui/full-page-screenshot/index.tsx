import React, { useState } from 'react';

function ImageMerger({ imageUrls }) {
  const [mergedImageBase64, setMergedImageBase64] = useState('');

  const mergeAndDownload = () => {
    const loadImage = (url) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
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
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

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

        // Convert canvas to a data URL and download
        canvas.toBlob((blob) => {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.download = 'merged_image.png';
          link.href = url;
          document.body.appendChild(link); // Append the link to the body
          link.click();
          document.body.removeChild(link); // Clean up
          URL.revokeObjectURL(url); // Free up memory
        }, 'image/png');
      })
      .catch((error) => {
        console.error('Failed to load images:', error);
      });
  };

  return (
    <div>
      <button onClick={mergeAndDownload}>Merge Images</button>

      {mergedImageBase64 && (
        <div>
          <h3>Merged Image:</h3>
          <img src={mergedImageBase64} alt="Merged" />
        </div>
      )}
    </div>
  );
}

export default ImageMerger;
