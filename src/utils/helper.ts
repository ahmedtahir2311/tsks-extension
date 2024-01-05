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
