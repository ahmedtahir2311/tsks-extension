import { useEffect, useRef, useState } from "react";
import style from "./captured.module.scss";

const CapturedImage = ({ imageURL, type }) => {
  const canvasRef = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Skip if no data or canvas
    if (!canvasRef.current || !imageURL) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    // For safety, set initial dimensions
    canvas.width = 800;
    canvas.height = 600;

    // Create blob from data URI
    try {
      // Only process if it's a data URI
      if (imageURL.startsWith("data:image")) {
        // Strip the data:image/png;base64, prefix
        const base64Data = imageURL.split(",")[1];

        // Convert base64 to binary
        const byteString = atob(base64Data);

        // Create array buffer
        const arrayBuffer = new ArrayBuffer(byteString.length);
        const uint8Array = new Uint8Array(arrayBuffer);

        // Fill array buffer
        for (let i = 0; i < byteString.length; i++) {
          uint8Array[i] = byteString.charCodeAt(i);
        }

        // Create blob and object URL
        const blob = new Blob([arrayBuffer], { type: "image/png" });
        const objectUrl = URL.createObjectURL(blob);

        // Load image from object URL
        const img = new Image();
        img.onload = () => {
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          // Clean up
          URL.revokeObjectURL(objectUrl);
        };

        img.onerror = (e) => {
          console.error("Image load error:", e);
          setError("Error loading image from blob");
        };

        img.src = objectUrl;
      } else {
        setError("Not a data URI image");
      }
    } catch (err) {
      console.error("Processing error:", err);
      setError(`Error processing image: ${err.message}`);
    }
  }, [imageURL]);

  return (
    <div className={""}>
      <p
        style={{
          marginBottom: "12px",
        }}
      >
        Screenshot Captured
      </p>

      <div className={style.imgWrapper}>
        <canvas
          ref={canvasRef}
          className={type === "fullPageScreenshot" ? style.img2 : ""}
          style={{ border: "1px solid #ccc", width: "350px" }}
        />
        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    </div>
  );
};

export default CapturedImage;
