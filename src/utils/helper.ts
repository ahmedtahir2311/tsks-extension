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
