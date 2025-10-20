import { discardRecording } from "../../../store/actions";
import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";
import { getLocation } from "../../helper-functions";
import { clearSelectionDevtools, getSelectiveDevtools } from "../devtools";
import {
  captureTypes,
  createInstantReplayBody,
  createRecordingCheckBody,
  createScreenshotCheckBody,
  defaultStorages,
  handleS3Calls,
  handleTrimCall,
  isDefaultStorageSelected,
} from "./helpers";

export const createCheck = async (request, sender) => {
  try {
    const location = await getLocation();

    // Get local storage data
    const settings: any = (await localStorage.get("settings")) || {};
    const defaultstorage = defaultStorages.DEFAULT;

    const token = await localStorage.get("accessToken");

    const { devtoolsRecording: allowDevToolsRecording } = settings;

    const states: any = store.getState();
    console.log("states", states.captured)
    console.log("states", states.captured.source)
    const { captured = {}, recording = {} } = states || {};
    const {
      projectId = null,
      tagIds = [],
      title = "",
      isPublic = false,
      comments = [],
      files = [],
    } = captured || {};
    const generalInfo: any = captured.deviceInfo;

    const AuthorizationToken = token;
    const headers = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = AuthorizationToken;
    }

    const endStartDiff = (recording?.endTime - recording?.startTime) / 1000;
    const trimmedVideoStartTime = recording?.trimStart || 0;
    const trimmedVideoEndTime = recording?.trimEnd || endStartDiff || 100;
    const trimmedTimeDiff = trimmedVideoEndTime - trimmedVideoStartTime;
    const duration = recording?.duration || trimmedTimeDiff; // Both Duration and trimmedTimeDiff will always be equal
    const durationCalculated = Math.floor(duration);
    const totalDuration = Math.floor(recording?.fullDuration);

    // const allowTrimming = totalDuration !== durationCalculated;
    // const allowTrimming = Math.abs(duration - recording?.fullDuration) > 1.5;
    const allowTrimming = false

    let devtools = {};
    if (allowDevToolsRecording) {
      devtools = getSelectiveDevtools();
      const devToolsKeys = Object.keys(devtools);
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
    }

    const body = {
      url: generalInfo?.url,
      device: generalInfo?.device,
      browser: generalInfo?.browser,
      viewPortSize: generalInfo?.viewPortSize,
      networkSpeed: generalInfo?.networkSpeed,
      country: location,
      shouldCreatePublicLink: settings.linkType === "Public",
      type: captured?.type,
      ...(captured?.comment?.text ? { comment: captured?.comment?.text } : {}),
      ...(captured?.comment?.files?.length > 0
        ? { file: captured?.comment?.files }
        : {}),
      devtools,
      projectId,
      tagIds,
      title,
      isPublic,
      comments,
      files
    };

    let res = null;
    if (captured?.type === captureTypes.INSTANT_REPLAY) {
      res = await createInstantReplayBody({
        states,
        body,
        headers,
      });
    } else if (
      captured?.type === captureTypes.CURRENT_TAB ||
      captured?.type === captureTypes.FULL_SCREEN
    ) {
      res = await createRecordingCheckBody({
        states,
        body,
        headers,
      });
    } else if (
      captured?.type === captureTypes.VISIBLE_SCREENSHOT ||
      captured?.type === captureTypes.SELECTED_AREA_SCREENSHOT ||
      captured?.type === captureTypes.FULL_PAGE_SCREENSHOT
    ) {
      res = await createScreenshotCheckBody({ body, headers });
    }

    if (!res) return;

    const responseData = await res?.json();

    if (
      captured?.type === captureTypes.VISIBLE_SCREENSHOT ||
      captured?.type === captureTypes.SELECTED_AREA_SCREENSHOT ||
      captured?.type === captureTypes.FULL_PAGE_SCREENSHOT
    ) {
      await handleS3Calls({
        states,
        devtools,
        responseData,
        headers,
        allowDevToolsRecording: false,
      });
    } else if (captured?.type === captureTypes.INSTANT_REPLAY) {
      await handleS3Calls({
        states,
        devtools,
        responseData,
        headers,
        allowDevToolsRecording,
      });
    } else if (
      captured?.type === captureTypes.CURRENT_TAB ||
      captured?.type === captureTypes.FULL_SCREEN
    ) {
      if (!allowTrimming) {
        await handleS3Calls({
          states,
          devtools,
          responseData,
          headers,
          allowDevToolsRecording,
        });
      }
      if (allowTrimming) {
        await handleTrimCall({
          body,
          AuthorizationToken,
          responseData,
          headers,
          recording,
        });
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
      return { msg: `${responseData?.msg} and link copy to Clipboard` };
    } else {
      const errorMessage =
        Object?.values(responseData?.error || {})?.[0] || "Network Error"; // Extract the error message
      return { error: errorMessage };
    }
  } catch (error) {
    return { error: error.message };
  }
};
