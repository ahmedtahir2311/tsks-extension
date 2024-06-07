import { API_BASE_URL } from "../../../constants/secrets";
import { clearDevtools, discardRecording } from "../../../store/actions";
import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";
import { getLocation } from "../../helper-functions";
import { getSelectiveDevtools } from "../devtools";

export const createCheck = async (request, sender) => {
  try {
    const states: any = store.getState();
    const generalInfo: any = states.captured.deviceInfo;

    const settings: any = (await localStorage.get("settings")) || {};
    const {
      // tabs = [],
    } = states;
    // const recordDevTools = settings.devtoolsRecording;

    const devtools = getSelectiveDevtools();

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

    const res = await fetch(`${API_BASE_URL}/api/checks/create-check`, {
      method: "POST",
      body: JSON.stringify(body),
      headers: headers,
    });
    const responseData = await res.json();

    if (res.ok) {
      store.dispatch(discardRecording());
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
      return { error: errorMessage };
    }
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
};
