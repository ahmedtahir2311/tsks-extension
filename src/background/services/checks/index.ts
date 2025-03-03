import { API_BASE_URL } from "../../../constants/secrets";
import { discardRecording } from "../../../store/actions";
import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";
import { getLocation, getTimestampInSeconds } from "../../helper-functions";
import { clearSelectionDevtools, getSelectiveDevtools } from "../devtools";

const defaultStorages = {
  GOOGLE_DRIVE: "Google Drive",
  S3: "S3",
};
const captureTypes = {
  CURRENT_TAB: "currentTab",
  FULL_SCREEN: "fullScreen",
  INSTANT_REPLAY: "instantReplay",
  VISIBLE_SCREENSHOT: "visibleScreenshot",
  SELECTED_AREA_SCREENSHOT: "selectedAreaScreenshot",
  FULL_PAGE_SCREENSHOT: "fullPageScreenshot",
}
// export const createCheck = async (request, sender) => {
//   try {
//     const defaultstorage = await localStorage.get("defaultStorage");
//     const states: any = store.getState();
//     const generalInfo: any = states.captured.deviceInfo;

//     const settings: any = (await localStorage.get("settings")) || {};

//     const devtools = getSelectiveDevtools();

//     const devToolsKeys = Object.keys(devtools);
//     const location = await getLocation();
//     const token = await localStorage.get("accessToken");
//     const AuthorizationToken = token;
//     const headers = {
//       "Content-Type": "application/json",
//     };

//     if (token) {
//       headers["Authorization"] = AuthorizationToken;
//     }
//     devToolsKeys.forEach((key) => {
//       if (
//         !devtools[key].consoles.length &&
//         !devtools[key].tabInfo.length &&
//         !devtools[key].networks.length &&
//         !devtools[key].actions.length
//       ) {
//         delete devtools[key];
//       }
//     });

//     let body: any = {
//       url: generalInfo?.url,
//       device: generalInfo?.device,
//       browser: generalInfo?.browser,
//       viewPortSize: generalInfo?.viewPortSize,
//       networkSpeed: generalInfo?.networkSpeed,
//       country: location,
//       shouldCreatePublicLink: settings.linkType === "Public",
//       type: states?.captured?.type,
//       source: states?.captured?.source,
//       ...(states?.captured?.comment?.text
//         ? { comment: states?.captured?.comment?.text }
//         : {}),
//       ...(states?.captured?.comment?.files?.length > 0
//         ? { file: states?.captured?.comment?.files }
//         : {}),

//       devtools,
//     };

//     const endStartDiff =
//       (states?.recording?.endTime - states?.recording?.startTime) / 1000;
//     const trimmedVideoStartTime = states?.recording?.trimStart || 0;
//     const trimmedVideoEndTime =
//       states?.recording?.trimEnd || endStartDiff || 100;
//     const trimmedTimeDiff = trimmedVideoEndTime - trimmedVideoStartTime;
//     const duration = states?.recording?.duration || trimmedTimeDiff; // Both Duration and trimmedTimeDiff will always be equal

//     if (
//       states.captured.type === "currentTab" ||
//       states.captured.type === "fullScreen" ||
//       states.captured.type === "instantReplay"
//     ) {
//       body.duration =
//         states.recording.duration ||
//         (states.recording.endTime - states.recording.startTime) / 1000; // Note: it can not be calculated in background.js as we do not have initial seconds
//       body.recStartTime = states.recording.startTime;
//       body.recEndTime = states.recording.endTime;
//       body.pauseTimes = states.recording.pauseTimes;
//       body.resumeTimes = states.recording.resumeTimes;
//       body.startTime = states.recording.trimStart || 0;
//       body.endTime =
//         states.recording.trimEnd ||
//         (states.recording.endTime - states.recording.startTime) / 1000 ||
//         100;
//     }

//     // const totalDuration = Math.floor(
//     //   (states?.recording?.endTime - states?.recording?.startTime) / 1000
//     // );
//     const durationCalculated = Math.floor(duration);
//     const fullDuration = Math.floor(states?.recording?.fullDuration)
//     const totalDuration = fullDuration
//     if (states.captured.type === "instantReplay") {
//       delete body.recStartTime;
//       delete body.recEndTime;

//       const trimStart = body.startTime * 1000 || 0;
//       const trimEnd =
//         body.endTime * 1000 === body.duration ? 0 : body.endTime * 1000;

//       body.recStartTime = states.recording.startTime + trimStart;
//       body.recEndTime = states.recording.endTime + trimEnd;
//       body.replayPreview = states.captured.preview;
//     }

//     // if no trimming and default storage is Google
//     if (
//       (states.captured.type === "currentTab" ||
//         states.captured.type === "fullScreen") &&
//       defaultstorage === "Google Drive" &&
//       totalDuration === durationCalculated
//     ) {
//       body.recordingPreview = states.captured.preview;
//     }

//     // visibleScreenshot
//     const apiUrl =
//       states.captured.type === "visibleScreenshot" ||
//       states.captured.type === "selectedAreaScreenshot" ||
//       states.captured.type === "fullPageScreenshot"
//         ? "create-screenshot-check"
//         : states.captured.type === "instantReplay"
//         ? "create-replay-check"
//         : "create-recording-check";

//     const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
//       method: "POST",
//       body: JSON.stringify(body),
//       headers: headers,
//     });
//     const responseData = await res.json();

//     //if no trimming and default storage is S3
//     if (
//       ((states.captured.type === "currentTab" ||
//         states.captured.type === "fullScreen") &&
//         defaultstorage === "S3" &&
//         totalDuration === durationCalculated) ||
//       (defaultstorage === "S3" && states.captured.type === "instantReplay")
//     ) {
//       delete body.source;
//       delete body.devtools;

//       //processing the devtools
//       const devtoolsData = Object.entries(devtools).reduce(
//         (acc, [tabId, data]: any) => {
//           acc[tabId] = {
//             networks: data?.networks?.map((network) => ({
//               ...network,
//               second: getTimestampInSeconds(
//                 network.createdAt,
//                 states.recording.startTime,
//                 states.recording.endTime,
//                 states.recording.pauseTimes,
//                 states.recording.resumeTimes,
//                 states.recording.trimStart || 0,
//                 states.recording.trimEnd ||
//                   (states.recording.endTime - states.recording.startTime) /
//                     1000 ||
//                   100, ////trim end time
//                 states.recording.duration
//               ),
//             })),
//             actions: data?.actions?.map((action) => ({
//               ...action,
//               second: getTimestampInSeconds(
//                 action.createdAt,
//                 states.recording.startTime,
//                 states.recording.endTime,
//                 states.recording.pauseTimes,
//                 states.recording.resumeTimes,
//                 states.recording.trimStart || 0,
//                 states.recording.trimEnd ||
//                   (states.recording.endTime - states.recording.startTime) /
//                     1000 ||
//                   100, ////trim end time
//                 states.recording.duration
//               ),
//             })),
//             consoles: data?.consoles?.map((console) => ({
//               ...console,
//               second: getTimestampInSeconds(
//                 console.createdAt,
//                 states.recording.startTime,
//                 states.recording.endTime,
//                 states.recording.pauseTimes,
//                 states.recording.resumeTimes,
//                 states.recording.trimStart || 0,
//                 states.recording.trimEnd ||
//                   (states.recording.endTime - states.recording.startTime) /
//                     1000 ||
//                   100, ////trim end time
//                 states.recording.duration
//               ),
//             })),
//             tabInfo: data?.tabInfo?.map((tab) => ({
//               ...tab,
//             })),
//           };

//           return acc;
//         },
//         {}
//       );

//       //converting json string to a file
//       const devtoolsJson = JSON.stringify(devtoolsData);
//       const blob = new Blob([devtoolsJson], { type: "application/json" });
//       const jsonFile = new File([blob], "devtools.json", {
//         type: "application/json",
//       });

//       //converting SOURCE json string to a file  in case of instant reply
//       const blobIR = new Blob([states?.captured?.source], {
//         type: "application/json",
//       });
//       const jsonFileIR = new File([blobIR], "devtools.json", {
//         type: "application/json",
//       });

//       const devResponse = await fetch(`${responseData?.devtoolsSignedUrl}`, {
//         method: "PUT",
//         body: jsonFile,
//       });

//       let binaryData;

//       if (states.captured.type !== "instantReplay") {
//         binaryData = decodeBase64Uri(states.captured.source);
//       }
//       const sourceSignedUrlHeaders =
//         states.captured.type === "instantReplay"
//           ? {}
//           : {
//               "Content-Type": "video/mp4",
//             };

//       const sourceResponse = await fetch(`${responseData?.sourceSignedUrl}`, {
//         headers: sourceSignedUrlHeaders,
//         method: "PUT",
//         body:
//           states.captured.type === "instantReplay" ? jsonFileIR : binaryData,
//       });

//       const base64ImageData = decodeBase64Uri(states.captured.preview);

//       const thumbnailResponse = await fetch(
//         `${responseData?.thumbnailSignedUrl}`,
//         {
//           method: "PUT",
//           body: base64ImageData,
//           headers: {
//             "Content-Type": "image/png",
//           },
//         }
//       );

//       let updateBody: any = {
//         source: responseData?.sourceSignedUrl?.split("?")[0],
//         thumbnail: responseData?.thumbnailSignedUrl?.split("?")[0],
//         devtools: responseData?.devtoolsSignedUrl?.split("?")[0],
//       };

//       if (
//         devResponse?.status === 200 &&
//         sourceResponse?.status === 200 &&
//         thumbnailResponse?.status === 200
//       ) {
//         const resUpdateLinks = await fetch(
//           `${API_BASE_URL}/api/checks/update-check-links/${responseData?.checkId}`,
//           {
//             method: "PUT",
//             body: JSON.stringify(updateBody),
//             headers: headers,
//           }
//         );
//       }
//     }

//     //if trimming
//     if (
//       (states.captured.type === "currentTab" ||
//         states.captured.type === "fullScreen") &&
//       defaultstorage === "S3" &&
//       totalDuration !== durationCalculated
//     ) {
//       const requestBody = JSON.stringify({
//         ...body,
//         jwtToken: AuthorizationToken,
//         checkId: responseData?.checkId,
//       });

//       const res = await fetch(
//         `https://us-central1-handy-diorama-423813-e7.cloudfunctions.net/dev-trim`,
//         {
//           method: "POST",
//           headers: headers,
//           body: requestBody,
//         }
//       );
//     }

//     if (res.ok) {
//       //todo: what should i do if  after Creating Check
//       await clearSelectionDevtools();
//       store.dispatch(discardRecording());

//       chrome.scripting.executeScript({
//         target: { tabId: sender.tab?.id || states.initiatorTabId },
//         func: (link) => {
//           navigator.clipboard
//             .writeText(link)
//             .then(function () {})
//             .catch(function (error) {
//               console.error("Error copying text to clipboard: ", error);
//             });
//         },
//         args: [responseData?.link],
//       });

//       if (settings?.openInNewTab)
//         chrome.tabs.create({ url: responseData?.link, active: false });
//       return { msg: `${responseData.msg} and link copy to Clipboard` }; // Return the response if the request was successful
//     } else {
//       const errorMessage: any =
//         Object?.values(responseData?.error || {})?.[0] || "Network Error"; // Extract the error message
//       console.error("Error:", errorMessage);
//       return { error: errorMessage };
//     }
//   } catch (error) {
//     console.error(error);
//     return { error: error.message };
//   }
// };
export const createCheck = async (request, sender) => {
  try {
    const defaultstorage = await localStorage.get("defaultStorage");
    const states: any = store.getState();
    const generalInfo: any = states.captured.deviceInfo;

    const settings: any = (await localStorage.get("settings")) || {};

    const devtools = getSelectiveDevtools();

    const devToolsKeys = Object.keys(devtools);
    const location = await getLocation();
    const token = await localStorage.get("accessToken");
    const AuthorizationToken = token;
    const headers = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = AuthorizationToken;
    }

    const endStartDiff =
      (states?.recording?.endTime - states?.recording?.startTime) / 1000;
    const trimmedVideoStartTime = states?.recording?.trimStart || 0;
    const trimmedVideoEndTime =
      states?.recording?.trimEnd || endStartDiff || 100;
    const trimmedTimeDiff = trimmedVideoEndTime - trimmedVideoStartTime;
    const duration = states?.recording?.duration || trimmedTimeDiff; // Both Duration and trimmedTimeDiff will always be equal
    const durationCalculated = Math.floor(duration);
    const fullDuration = Math.floor(states?.recording?.fullDuration);
    const totalDuration = fullDuration;

    const allowTrimming = totalDuration !== durationCalculated;

    devToolsKeys.forEach((key) => {
      if (
        !devtools[key].consoles.length &&
        !devtools[key].tabInfo.length &&
        !devtools[key].networks.length &&
        !devtools[key].actions.length
      ) {
        delete devtools[key];
      }
    });

    let body: any = {
      url: generalInfo?.url,
      device: generalInfo?.device,
      browser: generalInfo?.browser,
      viewPortSize: generalInfo?.viewPortSize,
      networkSpeed: generalInfo?.networkSpeed,
      country: location,
      shouldCreatePublicLink: settings.linkType === "Public",
      type: states?.captured?.type,
      source: states?.captured?.source,
      ...(states?.captured?.comment?.text
        ? { comment: states?.captured?.comment?.text }
        : {}),
      ...(states?.captured?.comment?.files?.length > 0
        ? { file: states?.captured?.comment?.files }
        : {}),

      devtools,
    };

    // Covered
    // if (
    //   states.captured.type === "currentTab" ||
    //   states.captured.type === "fullScreen" ||
    //   states.captured.type === "instantReplay"
    // ) {
    //   body.duration =
    //     states.recording.duration ||
    //     (states.recording.endTime - states.recording.startTime) / 1000; // Note: it can not be calculated in background.js as we do not have initial seconds
    //   body.recStartTime = states.recording.startTime;
    //   body.recEndTime = states.recording.endTime;
    //   body.pauseTimes = states.recording.pauseTimes;
    //   body.resumeTimes = states.recording.resumeTimes;
    //   body.startTime = states.recording.trimStart || 0;
    //   body.endTime =
    //     states.recording.trimEnd ||
    //     (states.recording.endTime - states.recording.startTime) / 1000 ||
    //     100;
    // }

    // Covered
    // if (states.captured.type === "instantReplay") {
    //   // CHANGES: why need to delete if we are gonna add it again
    //   // delete body.recStartTime;
    //   // delete body.recEndTime;

    //   const trimStart = body.startTime * 1000 || 0;
    //   const trimEnd =
    //     body.endTime * 1000 === body.duration ? 0 : body.endTime * 1000;

    //   body.recStartTime = states.recording.startTime + trimStart;
    //   body.recEndTime = states.recording.endTime + trimEnd;
    //   body.replayPreview = states.captured.preview;
    // }

    //Covered
    // if no trimming and default storage is Google
    // if (
    //   (states.captured.type === "currentTab" ||
    //     states.captured.type === "fullScreen") &&
    //   defaultstorage === "Google Drive" &&
    //   totalDuration === durationCalculated
    // ) {
    //   body.recordingPreview = states.captured.preview;
    // }

    // Covered
    // visibleScreenshot
    // const apiUrl =
    //   states.captured.type === "visibleScreenshot" ||
    //   states.captured.type === "selectedAreaScreenshot" ||
    //   states.captured.type === "fullPageScreenshot"
    //     ? "create-screenshot-check"
    //     : states.captured.type === "instantReplay"
    //     ? "create-replay-check"
    //     : "create-recording-check";

    // const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    //   method: "POST",
    //   body: JSON.stringify(body),
    //   headers: headers,
    // });
    // const responseData = await res.json();

    let res = null;

    if (states.captured.type === "instantReplay") {
      res = await createInstantReplayBody(states, body, headers);
    } else if (
      states.captured.type === "currentTab" ||
      states.captured.type === "fullScreen"
    ) {
      res = await createRecordingCheckBody(
        states,
        body,
        headers,
        defaultstorage,
        allowTrimming
      );
    } else if (
      states.captured.type === "visibleScreenshot" ||
      states.captured.type === "selectedAreaScreenshot" ||
      states.captured.type === "fullPageScreenshot"
    ) {
      res = await createScreenshotCheckBody(body, headers);
    }
    const responseData = await res.json();

    //if no trimming and default storage is S3
    if (
      ((states.captured.type === "currentTab" ||
        states.captured.type === "fullScreen") &&
        defaultstorage === "S3" &&
        !allowTrimming) ||
      (defaultstorage === "S3" && states.captured.type === "instantReplay")
    ) {
      delete body.source;
      delete body.devtools;

      // Covered
      //processing the devtools
      // const devtoolsData = Object.entries(devtools).reduce(
      //   (acc, [tabId, data]: any) => {
      //     acc[tabId] = {
      //       networks: data?.networks?.map((network) => ({
      //         ...network,
      //         second: getTimestampInSeconds(
      //           network.createdAt,
      //           states.recording.startTime,
      //           states.recording.endTime,
      //           states.recording.pauseTimes,
      //           states.recording.resumeTimes,
      //           states.recording.trimStart || 0,
      //           states.recording.trimEnd ||
      //             (states.recording.endTime - states.recording.startTime) /
      //               1000 ||
      //             100, ////trim end time
      //           states.recording.duration
      //         ),
      //       })),
      //       actions: data?.actions?.map((action) => ({
      //         ...action,
      //         second: getTimestampInSeconds(
      //           action.createdAt,
      //           states.recording.startTime,
      //           states.recording.endTime,
      //           states.recording.pauseTimes,
      //           states.recording.resumeTimes,
      //           states.recording.trimStart || 0,
      //           states.recording.trimEnd ||
      //             (states.recording.endTime - states.recording.startTime) /
      //               1000 ||
      //             100, ////trim end time
      //           states.recording.duration
      //         ),
      //       })),
      //       consoles: data?.consoles?.map((console) => ({
      //         ...console,
      //         second: getTimestampInSeconds(
      //           console.createdAt,
      //           states.recording.startTime,
      //           states.recording.endTime,
      //           states.recording.pauseTimes,
      //           states.recording.resumeTimes,
      //           states.recording.trimStart || 0,
      //           states.recording.trimEnd ||
      //             (states.recording.endTime - states.recording.startTime) /
      //               1000 ||
      //             100, ////trim end time
      //           states.recording.duration
      //         ),
      //       })),
      //       tabInfo: data?.tabInfo?.map((tab) => ({
      //         ...tab,
      //       })),
      //     };

      //     return acc;
      //   },
      //   {}
      // );

      // //converting json string to a file
      // const devtoolsJson = JSON.stringify(devtoolsData);
      // const blob = new Blob([devtoolsJson], { type: "application/json" });
      // const jsonFile = new File([blob], "devtools.json", {
      //   type: "application/json",
      // });

      // //converting SOURCE json string to a file  in case of instant reply
      // const blobIR = new Blob([states?.captured?.source], {
      //   type: "application/json",
      // });
      // const jsonFileIR = new File([blobIR], "devtools.json", {
      //   type: "application/json",
      // });

      // const devResponse = await fetch(`${responseData?.devtoolsSignedUrl}`, {
      //   method: "PUT",
      //   body: jsonFile,
      // });

      const { devResponse, sourceResponse, thumbnailResponse } = await devtoolsToData({
        states,
        devtools,
        responseData,
      });

      // covered
      // let binaryData;

      // if (states.captured.type !== "instantReplay") {
      //   binaryData = decodeBase64Uri(states.captured.source);
      // }
      // const sourceSignedUrlHeaders =
      //   states.captured.type === "instantReplay"
      //     ? {}
      //     : {
      //         "Content-Type": "video/mp4",
      //       };

      // const sourceResponse = await fetch(`${responseData?.sourceSignedUrl}`, {
      //   headers: sourceSignedUrlHeaders,
      //   method: "PUT",
      //   body:
      //     states.captured.type === "instantReplay" ? jsonFileIR : binaryData,
      // });

      let updateBody: any = {
        source: responseData?.sourceSignedUrl?.split("?")[0],
        thumbnail: responseData?.thumbnailSignedUrl?.split("?")[0],
        devtools: responseData?.devtoolsSignedUrl?.split("?")[0],
      };

      if (
        devResponse?.status === 200 &&
        sourceResponse?.status === 200 &&
        thumbnailResponse?.status === 200
      ) {
        const resUpdateLinks = await fetch(
          `${API_BASE_URL}/api/checks/update-check-links/${responseData?.checkId}`,
          {
            method: "PUT",
            body: JSON.stringify(updateBody),
            headers: headers,
          }
        );
      }
    }

    //if trimming
    if (
      (states.captured.type === "currentTab" ||
        states.captured.type === "fullScreen") &&
      defaultstorage === "S3" &&
      allowTrimming
    ) {
      const requestBody = JSON.stringify({
        ...body,
        jwtToken: AuthorizationToken,
        checkId: responseData?.checkId,
      });

      const res = await fetch(
        `https://us-central1-handy-diorama-423813-e7.cloudfunctions.net/dev-trim`,
        {
          method: "POST",
          headers: headers,
          body: requestBody,
        }
      );
    }

    if (res.ok) {
      //todo: what should i do if  after Creating Check
      await clearSelectionDevtools();
      store.dispatch(discardRecording());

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

      if (settings?.openInNewTab)
        chrome.tabs.create({ url: responseData?.link, active: false });
      return { msg: `${responseData.msg} and link copy to Clipboard` }; // Return the response if the request was successful
    } else {
      const errorMessage: any =
        Object?.values(responseData?.error || {})?.[0] || "Network Error"; // Extract the error message
      console.error("Error:", errorMessage);
      return { error: errorMessage };
    }
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
};

const createRecordingCheckBody = async (
  states,
  sharedBody,
  headers,
  defaultstorage,
  allowTrimming
) => {
  const { source, ...rest } = sharedBody;
  const body = {
    // ...rest,
    ...sharedBody,
  };

  body.duration =
    states.recording.duration ||
    (states.recording.endTime - states.recording.startTime) / 1000; // Note: it can not be calculated in background.js as we do not have initial seconds
  body.recStartTime = states.recording.startTime;
  body.recEndTime = states.recording.endTime;
  body.pauseTimes = states.recording.pauseTimes;
  body.resumeTimes = states.recording.resumeTimes;
  body.startTime = states.recording.trimStart || 0;
  body.endTime =
    states.recording.trimEnd ||
    (states.recording.endTime - states.recording.startTime) / 1000 ||
    100;

  if (allowTrimming) {
    delete body.source;
    delete body.devtools;
  }
  if (!allowTrimming && defaultstorage === defaultStorages.S3) {
    delete body.source;
    delete body.devtools;
  }

  if (!allowTrimming && defaultstorage === defaultStorages.GOOGLE_DRIVE) {
    body.recordingPreview = states.captured.preview;
  }

  const apiUrl = "create-recording-check";

  const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  });
  return res;
};

const createInstantReplayBody = async (states, body, headers) => {
  if (states.captured.type === "instantReplay") {
    body.duration =
      states.recording.duration ||
      (states.recording.endTime - states.recording.startTime) / 1000; // Note: it can not be calculated in background.js as we do not have initial seconds
    body.recStartTime = states.recording.startTime;
    body.recEndTime = states.recording.endTime;
    body.pauseTimes = states.recording.pauseTimes;
    body.resumeTimes = states.recording.resumeTimes;
    body.startTime = states.recording.trimStart || 0;
    body.endTime =
      states.recording.trimEnd ||
      (states.recording.endTime - states.recording.startTime) / 1000 ||
      100;

    const trimStart = body.startTime * 1000 || 0;
    const trimEnd =
      body.endTime * 1000 === body.duration ? 0 : body.endTime * 1000;

    body.recStartTime = states.recording.startTime + trimStart;
    body.recEndTime = states.recording.endTime + trimEnd;
    body.replayPreview = states.captured.preview;
  }

  const apiUrl = "create-replay-check";

  const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  });
  return res;
};
const createScreenshotCheckBody = async (body, headers) => {
  const apiUrl = "create-screenshot-check";

  const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  });
  return res;
};

const devtoolsToData = async ({ devtools, states, responseData }) => {
  //  processing the devtools
  const devtoolsData = Object.entries(devtools).reduce(
    (acc, [tabId, data]: any) => {
      acc[tabId] = {
        networks: data?.networks?.map((network) => ({
          ...network,
          second: getTimestampInSeconds(
            network.createdAt,
            states.recording.startTime,
            states.recording.endTime,
            states.recording.pauseTimes,
            states.recording.resumeTimes,
            states.recording.trimStart || 0,
            states.recording.trimEnd ||
              (states.recording.endTime - states.recording.startTime) / 1000 ||
              100, ////trim end time
            states.recording.duration
          ),
        })),
        actions: data?.actions?.map((action) => ({
          ...action,
          second: getTimestampInSeconds(
            action.createdAt,
            states.recording.startTime,
            states.recording.endTime,
            states.recording.pauseTimes,
            states.recording.resumeTimes,
            states.recording.trimStart || 0,
            states.recording.trimEnd ||
              (states.recording.endTime - states.recording.startTime) / 1000 ||
              100, ////trim end time
            states.recording.duration
          ),
        })),
        consoles: data?.consoles?.map((console) => ({
          ...console,
          second: getTimestampInSeconds(
            console.createdAt,
            states.recording.startTime,
            states.recording.endTime,
            states.recording.pauseTimes,
            states.recording.resumeTimes,
            states.recording.trimStart || 0,
            states.recording.trimEnd ||
              (states.recording.endTime - states.recording.startTime) / 1000 ||
              100, ////trim end time
            states.recording.duration
          ),
        })),
        tabInfo: data?.tabInfo?.map((tab) => ({
          ...tab,
        })),
      };

      return acc;
    },
    {}
  );
  //converting json string to a file
  const devtoolsJson = JSON.stringify(devtoolsData);
  const blob = new Blob([devtoolsJson], { type: "application/json" });
  const jsonFile = new File([blob], "devtools.json", {
    type: "application/json",
  });

  //converting SOURCE json string to a file  in case of instant reply
  const blobIR = new Blob([states?.captured?.source], {
    type: "application/json",
  });
  const jsonFileIR = new File([blobIR], "devtools.json", {
    type: "application/json",
  });

  const devResponse = await fetch(`${responseData?.devtoolsSignedUrl}`, {
    method: "PUT",
    body: jsonFile,
  });

  let sourceResponse;
  if (states.captured.type === "instantReplay") {
    sourceResponse = await fetch(`${responseData?.sourceSignedUrl}`, {
      headers: {},
      method: "PUT",
      body: jsonFileIR,
    });
  }
  if (states.captured.type !== "instantReplay") {
    const binaryData = decodeBase64Uri(states.captured.source);

    sourceResponse = await fetch(`${responseData?.sourceSignedUrl}`, {
      headers: {
        "Content-Type": "video/mp4",
      },
      method: "PUT",
      body: binaryData,
    });
  }

  const base64ImageData = decodeBase64Uri(states.captured.preview);

  const thumbnailResponse = await fetch(`${responseData?.thumbnailSignedUrl}`, {
    method: "PUT",
    body: base64ImageData,
    headers: {
      "Content-Type": "image/png",
    },
  });

  return { devResponse, sourceResponse, thumbnailResponse };
};

function decodeBase64Uri(base64Uri) {
  const base64 = base64Uri.split(",")[1];
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// SS

// Insnat replay / trim instant replay
// recoridng / trim recording / S3/ Google Drive
