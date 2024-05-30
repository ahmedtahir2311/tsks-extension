import { API_BASE_URL } from "../../../constants/secrets";
import { clearDevtools, discardCaptureData } from "../../../store/actions";
import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";
import {
  closeOffscreenDocument,
  ensureOffscreenDocument,
} from "../../helpers/off-screen";

export const createCheck = async (request, sender) => {
  try {
    const states: any = store.getState();
    const generalInfo: any = states.captured.deviceInfo;

    const settings: any = (await localStorage.get("settings")) || {};
    const {
      // tabs = [],

      devTools = {},
    } = states;
    // const recordDevTools = settings.devtoolsRecording;

    let devtools = devTools;

    // if (recordDevTools) {
    //   for (const tab of tabs) {
    //     if (tab && devtools[tab?.tabId]) {
    //       if (!devtools?.[tab?.tabId]?.tabInfo) {
    //         devtools[tab.tabId].tabInfo = [];
    //       }

    //       devtools?.[tab?.tabId] && devtools?.[tab?.tabId]?.tabInfo?.push(tab);
    //     }
    //   }
    // }

    const location = await getLocation();
    const token = await localStorage.get("accessToken");
    const AuthorizationToken = token;
    const headers = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = AuthorizationToken;
    }

    let body: any = {
      url: generalInfo?.url,
      device: generalInfo?.device,
      browser: generalInfo?.browser,
      viewPortSize: generalInfo?.viewPortSize,
      networkSpeed: generalInfo?.networkSpeed,
      country: location,
      shouldCreatePublicLink: settings.linkType === "Public",
      type: states.captured.type,
      source: states.captured.source,
      ...(states?.captured?.comment?.text
        ? { comment: states?.captured?.comment?.text }
        : {}),
      ...(states?.captured?.comment?.files?.length > 0
        ? { file: states?.captured?.comment?.files }
        : {}),

      devtools,
    };

    if (
      states.captured.type === "currentTab" ||
      states.captured.type === "fullScreen"
    ) {
      body.duration = states.recording.duration; // TODO Calculate on runtime.
      body.recStartTime = states.recording.startTime;
      body.recEndTime = states.recording.endTime;
      body.pauseTimes = states.recording.pauseTimes;
      body.resumeTimes = states.recording.resumeTimes;
      body.startTime = states.recording.startTime;
      body.endTime = states.recording.endTime;
    }

    const res = await fetch(`${API_BASE_URL}/api/checks/create-check`, {
      method: "POST",
      body: JSON.stringify(body),
      headers: headers,
    });
    const responseData = await res.json();

    if (res.ok) {
      store.dispatch(discardCaptureData());
      store.dispatch(clearDevtools());

      chrome.scripting.executeScript({
        target: { tabId: sender.tab?.id || states.initiatorTabId },
        func: (link) => {
          navigator.clipboard
            .writeText(link)
            .then(function () {})
            .catch(function (error) {
              console.error("Error copying text to clipboard: ", error);
            });
        },
        args: [responseData?.link],
      });

      //todo: with off-screen
      // await ensureOffscreenDocument(
      //   () => {
      //     console.log("i want to sned messa");
      //     chrome.runtime
      //       .sendMessage({
      //         type: "copy-to-clipboard",
      //         target: "offscreen",
      //         data: responseData?.link,
      //       })
      //       .then((res) => {

      //       });
      //   },
      //   {
      //     reasons: [chrome.offscreen.Reason.CLIPBOARD],
      //     justification: "Clipboard access to Copy to Clipboard",
      //   }
      // );
      if (settings?.openInNewTab)
        chrome.tabs.create({ url: responseData?.link, active: false });
      return { msg: `${responseData.msg} and link copy to Clipboard` }; // Return the response if the request was successful
    } else {
      const errorMessage: any =
        Object?.values(responseData?.error || {})?.[0] || "Network Error"; // Extract the error message
      console.error("Error:", errorMessage);
    }
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
};

const getLocation = async () => {
  return new Promise((resolve, reject) => {
    try {
      localStorage.get("location").then((location) => {
        if (typeof location !== "string") {
          fetch("http://ip-api.com/json")
            .then((response) => {
              if (!response.ok) {
                reject("Error fetching location details");
              }
              return response.json();
            })
            .then((data) => {
              const { country, city } = data;
              let location = `${country}`;
              if (city && country) {
                location = `${city}, ${country}`;
              }
              localStorage.set("location", location).then(() => {
                resolve(location);
                return;
              });
            });
        } else {
          resolve(location);
          return;
        }
      });
    } catch (error) {
      reject("Error fetching location details");
      return;
    }
  });
};

// const getGeneralInfo = async (tabId) => {
//   const [result] = await chrome.scripting.executeScript({
//     target: { tabId: tabId },
//     func: () => {
//       function getOSVersion() {
//         const userAgent = navigator.userAgent;
//         let osVersion = "";
//         if (userAgent.includes("Windows NT")) {
//           osVersion = "Windows OS";
//         } else if (userAgent.includes("Mac OS X")) {
//           osVersion = "Mac OS";
//         } else if (userAgent.includes("Linux")) {
//           osVersion = "Linux OS";
//         } else {
//           osVersion = "Unknown OS";
//         }
//         return osVersion.replace(/_/g, ".");
//       }

//       function getBrowserInfo() {
//         const userAgent = navigator.userAgent;
//         let browserName = navigator.appName;
//         let fullVersion = "";

//         if (userAgent.includes("OPR/")) {
//           browserName = "Opera";
//           fullVersion = userAgent.split("OPR/")[1].split(" ")[0];
//         } else if (userAgent.includes("Edg/")) {
//           browserName = "Microsoft Edge";
//           fullVersion = userAgent.split("Edg/")[1].split(" ")[0];
//         } else if (userAgent.includes("Chrome")) {
//           browserName = "Chrome";
//           fullVersion = userAgent.split("Chrome/")[1].split(" ")[0];
//         } else if (
//           userAgent.includes("Safari") &&
//           !userAgent.includes("Chrome")
//         ) {
//           browserName = "Safari";
//           fullVersion = userAgent.split("Version/")[1].split(" ")[0];
//         } else if (userAgent.includes("Firefox")) {
//           browserName = "Firefox";
//           fullVersion = userAgent.split("Firefox/")[1].split(" ")[0];
//         } else if (userAgent.includes("MSIE")) {
//           browserName = "Internet Explorer";
//           fullVersion = userAgent.split("MSIE ")[1].split(";")[0];
//         } else if (userAgent.includes("Trident")) {
//           browserName = "Internet Explorer";
//           fullVersion = userAgent.split("rv:")[1].split(")")[0];
//         } else {
//           fullVersion = "unknown";
//         }

//         if (fullVersion == "unknown" || fullVersion == "") {
//           fullVersion = navigator.appVersion;
//         }

//         return `${browserName} ${fullVersion}`;
//       }

//       function getInternetSpeedCategory() {
//         if (navigator && "connection" in navigator) {
//           const { downlink, effectiveType }: any = navigator.connection;
//           let connectionSpeed = "";
//           if (downlink <= 0 || !downlink) {
//             connectionSpeed = "No Internet";
//           } else if (downlink <= 10) {
//             connectionSpeed = "Slow";
//           } else if (downlink >= 10 && downlink <= 100) {
//             connectionSpeed = "Medium";
//           } else if (downlink >= 100) {
//             connectionSpeed = "Fast";
//           }
//           return `${connectionSpeed} (${effectiveType})`;
//         } else {
//           return `Connection API not supported `;
//         }
//       }

//       function getScreenDimensions() {
//         const screenWidth = window.innerWidth;
//         const screenHeight = window.innerHeight;

//         return `${screenWidth}x${screenHeight}`;
//       }

//       const viewPortSize = getScreenDimensions();
//       const networkSpeed = getInternetSpeedCategory();
//       const device = getOSVersion();
//       const browser = getBrowserInfo();
//       const url = window.location.href;
//       return {
//         url,
//         device,
//         browser,
//         viewPortSize,
//         networkSpeed,
//       };
//     },
//   });

//   const { url, device, browser, viewPortSize, networkSpeed } = result.result;
//   return { url, device, browser, viewPortSize, networkSpeed };
// };
