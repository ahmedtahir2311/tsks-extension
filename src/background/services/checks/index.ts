import { json } from "react-router-dom";
import { API_BASE_URL } from "../../../constants/secrets";
import { clearDevtools, discardRecording } from "../../../store/actions";
import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";
import { getLocation } from "../../helper-functions";
import { clearSelectionDevtools, getSelectiveDevtools } from "../devtools";

export const createCheck = async (request, sender) => {
  try {
    const states: any = store.getState();
    const generalInfo: any = states.captured.deviceInfo;

    const settings: any = (await localStorage.get("settings")) || {};

    const devtools = getSelectiveDevtools();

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
      states.captured.type === "fullScreen" ||
      states.captured.type === "instantReplay"
    ) {
      body.duration = states.recording.duration; // Note: it can not be calculated in background.js as we do not have initial seconds
      body.recStartTime = states.recording.startTime;
      body.recEndTime = states.recording.endTime;
      body.pauseTimes = states.recording.pauseTimes;
      body.resumeTimes = states.recording.resumeTimes;
      body.startTime = states.recording.trimStart || 0;
      body.endTime =
        states.recording.trimEnd ||
        (states.recording.endTime - states.recording.startTime) / 1000 ||
        100;
    }

    if (states.captured.type === "instantReplay") {
      delete body.recStartTime;
      delete body.recEndTime;

      const trimStart = body.startTime * 1000 || 0;
      const trimEnd =
        body.endTime * 1000 === body.duration ? 0 : body.endTime * 1000;

      body.recStartTime = states.recording.startTime + trimStart;
      body.recEndTime = states.recording.endTime + trimEnd;
      body.replayPreview = states.captured.preview;
    }

    const res = await fetch(`${API_BASE_URL}/api/checks/create-check`, {
      method: "POST",
      body: JSON.stringify(body),
      headers: headers,
    });
    const responseData = await res.json();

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

const getSource = async () => {
  try {
    console.log("here");
    const states = store.getState();

    const { recording, captured } = states;

    const type = captured.type;

    if (type !== "instantReplay") return captured.source;

    const recStart = recording.startTime;
    const recEnd = recording.endTime;

    const trimStart = recording.trimStart * 1000 || 0;
    const trimEnd =
      recording.trimEnd * 1000 === recEnd - recStart
        ? 0
        : recording.trimEnd * 1000;

    const startTrimTimestamp = recStart + Math.round(trimStart);
    const EndTrimTimestamp = recEnd - Math.round(trimEnd);
    console.log({
      recStart,
      recEnd,
      trimStart,
      trimEnd,
      startTrimTimestamp,
      EndTrimTimestamp,
    });

    if (recStart === startTrimTimestamp && recEnd === EndTrimTimestamp) {
      console.log("i am equal");
      return captured.source;
    }
    const events = JSON.parse(captured.source);
    console.log({ events });
    const updatedEvents = events.filter((event) => {
      console.log(
        event,
        event.timestamp >= startTrimTimestamp,
        event.timestamp <= EndTrimTimestamp
      );
      return (
        event.timestamp >= startTrimTimestamp &&
        event.timestamp <= EndTrimTimestamp
      );
    });
    console.log({ updatedEvents });
    return updatedEvents;
  } catch (error) {
    console.log(error);
  }
};
