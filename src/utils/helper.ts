import { getGeolocationAgain, updateDeviceInfo } from "../common";
import { storeDataChromeStorage } from "./access-token-util";
import { reduxStore } from "./redux-store.util";

export function debounce(func, delay) {
  let timeoutId;
  return function () {
    const context = this;
    const args = arguments;
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(context, args);
    }, delay);
  };
}

export const checkForDeviceInfo = async (deviceInfo) => {
  const { browser, device, location, networkSpeed, url, viewPortSize } =
    deviceInfo;

  if (browser && device && location && networkSpeed && url && viewPortSize) {
    return { browser, device, location, networkSpeed, url, viewPortSize };
  } else {
    const res = await updateDeviceInfo();
    return (res as any)?.data;
  }
};

export const getGeneralInfo = async () => {
  try {
    const viewPortSize = getScreenDimensions();
    const networkSpeed = getInternetSpeedCategory();
    const device = getOSVersion();
    const browser = getBrowserInfo();
    const url = window.location.href;
    const location = await getGeolocationDetailsByApi();
    return {
      url,
      device,
      browser,
      viewPortSize,
      location: (location as string) || "Geolocation Not Available",
      networkSpeed,
    };
  } catch (error) {
    console.error(error);
    return {
      device: "Not Detected",
      networkSpeed: "Not Detected",
      browser: "Not Detected",
      url: "Not Detected",
      viewPortSize: "Not Detected",
      location: "Not Detected",
    };
  }
};

//get platformInfo
function getOSVersion() {
  const userAgent = navigator.userAgent;
  let osVersion = "";
  if (userAgent.includes("Windows NT")) {
    osVersion = "Windows OS";
  } else if (userAgent.includes("Mac OS X")) {
    osVersion = "Mac OS";
  } else if (userAgent.includes("Linux")) {
    osVersion = "Linux OS";
  } else {
    osVersion = "Unknown OS";
  }
  return osVersion.replace(/_/g, ".");
}

function getBrowserInfo() {
  const userAgent = navigator.userAgent;
  let browserName = navigator.appName;
  let fullVersion = "";

  if (userAgent.includes("OPR/")) {
    browserName = "Opera";
    fullVersion = userAgent.split("OPR/")[1].split(" ")[0];
  } else if (userAgent.includes("Edg/")) {
    browserName = "Microsoft Edge";
    fullVersion = userAgent.split("Edg/")[1].split(" ")[0];
  } else if (userAgent.includes("Chrome")) {
    browserName = "Chrome";
    fullVersion = userAgent.split("Chrome/")[1].split(" ")[0];
  } else if (userAgent.includes("Safari") && !userAgent.includes("Chrome")) {
    browserName = "Safari";
    fullVersion = userAgent.split("Version/")[1].split(" ")[0];
  } else if (userAgent.includes("Firefox")) {
    browserName = "Firefox";
    fullVersion = userAgent.split("Firefox/")[1].split(" ")[0];
  } else if (userAgent.includes("MSIE")) {
    browserName = "Internet Explorer";
    fullVersion = userAgent.split("MSIE ")[1].split(";")[0];
  } else if (userAgent.includes("Trident")) {
    browserName = "Internet Explorer";
    fullVersion = userAgent.split("rv:")[1].split(")")[0];
  } else {
    fullVersion = "unknown";
  }

  if (fullVersion == "unknown" || fullVersion == "") {
    fullVersion = navigator.appVersion;
  }

  return `${browserName} ${fullVersion}`;
}

//get Connection Speed and Type
function getInternetSpeedCategory() {
  if (navigator && "connection" in navigator) {
    const { downlink, effectiveType } = navigator.connection as any;
    let connectionSpeed = "";
    if (downlink <= 0 || !downlink) {
      connectionSpeed = "No Internet";
    } else if (downlink <= 10) {
      connectionSpeed = "Slow";
    } else if (downlink >= 10 && downlink <= 100) {
      connectionSpeed = "Medium";
    } else if (downlink >= 100) {
      connectionSpeed = "Fast";
    }
    return `${connectionSpeed} (${effectiveType})`;
  } else {
    return `Connection API not supported `;
  }
}

function getScreenDimensions() {
  const screenWidth = window.screen.width;
  const screenHeight = window.screen.height;

  return `${screenWidth}x${screenHeight}`;
}

const getGeolocationDetailsByApi = async () => {
  try {
    const location = await storeDataChromeStorage.get("location");

    if (location) {
      console.log("location in Storage", location);
      return location;
    } else {
      const location = await getGeolocationAgain();

      console.log("location in helper", location);
      return location;
    }
  } catch (error) {
    console.error(error);
    return "";
  }
};
