import { API_BASE_URL } from "../../../constants/secrets";
import { discardRecording } from "../../../store/actions";
import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";
import { getLocation, getTimestampInSeconds } from "../../helper-functions";
import { clearSelectionDevtools, getSelectiveDevtools } from "../devtools";
import {
  captureTypes,
  createInstantReplayBody,
  createRecordingCheckBody,
  createScreenshotCheckBody,
  defaultStorages,
  handleS3Calls,
  handleTrimCall,
} from "./helpers";

export const createCheck = async (request, sender) => {
  try {
    const location = await getLocation();

    // Get local storage data
    const defaultstorage = await localStorage.get("defaultStorage");
    const settings: any = (await localStorage.get("settings")) || {};
    const token = await localStorage.get("accessToken");

    const states: any = store.getState();
    const generalInfo: any = states.captured.deviceInfo;

    const devtools = getSelectiveDevtools();
    const devToolsKeys = Object.keys(devtools);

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
    const totalDuration = Math.floor(states?.recording?.fullDuration);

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

    const body = {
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

    let res = null;

    if (states.captured.type === captureTypes.INSTANT_REPLAY) {
      res = await createInstantReplayBody({
        states,
        body,
        headers,
        defaultstorage,
      });
    } else if (
      states.captured.type === captureTypes.CURRENT_TAB ||
      states.captured.type === captureTypes.FULL_SCREEN
    ) {
      res = await createRecordingCheckBody({
        states,
        body,
        headers,
        defaultstorage,
        allowTrimming,
      });
    } else if (
      states.captured.type === captureTypes.VISIBLE_SCREENSHOT ||
      states.captured.type === captureTypes.SELECTED_AREA_SCREENSHOT ||
      states.captured.type === captureTypes.FULL_PAGE_SCREENSHOT
    ) {
      res = await createScreenshotCheckBody({ body, headers });
    }

    // Response is received
    const responseData = await res.json();

    // Case of default Storage is S3, Upload on S3
    if (defaultstorage === defaultStorages.S3) {
      if (states.captured.type === captureTypes.INSTANT_REPLAY) {
        await handleS3Calls({
          states,
          devtools,
          responseData,
          headers,
        });
      } else if (
        states.captured.type === captureTypes.CURRENT_TAB ||
        states.captured.type === captureTypes.FULL_SCREEN
      ) {
        // Upload on S3
        if (!allowTrimming) {
          await handleS3Calls({
            states,
            devtools,
            responseData,
            headers,
          });
        }
        // Upload on S3 and trimming will be done here
        if (allowTrimming) {
          await handleTrimCall({
            body,
            AuthorizationToken,
            responseData,
            headers,
          });
        }
      }
    }

    if (res.ok) {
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
      return { msg: `${responseData.msg} and link copy to Clipboard` };
    } else {
      const errorMessage =
        Object?.values(responseData?.error || {})?.[0] || "Network Error"; // Extract the error message
      return { error: errorMessage };
    }
  } catch (error) {
    return { error: error.message };
  }
};
