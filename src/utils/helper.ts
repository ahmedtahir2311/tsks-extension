export async function checkMicrophonePermission() {
  // Check if the navigator.permissions API is available
  if (navigator.permissions && navigator.permissions.query) {
    try {
      // Use the permissions API to check microphone permission
      const res = await navigator.permissions.query({
        name: "microphone" as PermissionName,
      });

      // Check if the permission is granted
      if (res.state === "granted") {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      // Handle any errors that might occur during the permission query
      console.error("Error querying microphone permission:", error);
      return false;
    }
  } else {
    // If the navigator.permissions API is not supported, return false
    return false;
  }
}

export function isErrorStatusCode(statusCode) {
  return (
    String(statusCode).startsWith("4") || String(statusCode).startsWith("5")
  );
}
export function isRedirectionStatusCode(statusCode) {
  return String(statusCode).startsWith("3");
}

export const hashingNetworkData = (data) => {
  const networkRequests = {
    All: data,
    "Fetch/Xrh": data.filter(
      (x) => x.type === "xmlhttprequest" && x.method !== "OPTIONS"
    ),
    JS: data.filter((x) => x.type === "script"),
    Css: data.filter((x) => x.type === "stylesheet"),
    Doc: data.filter((x) => x.type === "document"),
    Font: data.filter((x) => x.type === "font"),
    Img: data.filter((x) => x.type === "image"),

    WS: data.filter((x) => x.type === "websocket"),
    Other: data.filter(
      (x) =>
        x.type === "other" ||
        x.method === "OPTIONS" ||
        ![
          "xmlhttprequest",
          "script",
          "stylesheet",
          "document",
          "font",
          "image",
          "websocket",
        ].includes(x.type)
    ),
  };
  return networkRequests;
};

export const mediaConvertor = async (data, type) => {
  if (type === "Screenshot" || type === "Instant Replay") {
    return data;
  } else if (type === "Recording") {
    console.log(data, type);
    const videoBase64 = await convertBlobToBase64(data.url, data.blob.type);
    console.log(videoBase64);
    return videoBase64;
  }
};

async function fetchBlobData(blobUrl) {
  const response = await fetch(blobUrl);
  const blobData = await response.blob();
  return blobData;
}
// Create a function to convert Blob data to base64
export async function convertBlobToBase64(
  blobUrl: string,
  mimeType: string
): Promise<string> {
  const blobData = await fetchBlobData(blobUrl);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string; // Explicitly cast reader.result to string
      if (typeof result === "string") {
        resolve(`data:${mimeType};base64,${result.split(",")[1]}`); // Extract base64 part from the result
      } else {
        reject(
          new Error(
            "Failed to convert Blob to base64. FileReader result is not a string."
          )
        );
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blobData);
  });
}
