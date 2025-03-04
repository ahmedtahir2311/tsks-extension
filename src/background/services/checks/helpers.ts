import { API_BASE_URL } from "../../../constants/secrets";
import { getTimestampInSeconds } from "../../helper-functions";

export const defaultStorages = {
  GOOGLE_DRIVE: "Google Drive",
  S3: "S3",
};
export const captureTypes = {
  CURRENT_TAB: "currentTab",
  FULL_SCREEN: "fullScreen",
  INSTANT_REPLAY: "instantReplay",
  VISIBLE_SCREENSHOT: "visibleScreenshot",
  SELECTED_AREA_SCREENSHOT: "selectedAreaScreenshot",
  FULL_PAGE_SCREENSHOT: "fullPageScreenshot",
};

export const createRecordingCheckBody = async ({
  states,
  body,
  headers,
  defaultstorage,
  allowTrimming,
}) => {
  const parsedBody = {
    ...body,
    duration:
      states.recording.duration ||
      (states.recording.endTime - states.recording.startTime) / 1000, // Note: it can not be calculated in background.js as we do not have initial seconds
    recStartTime: states.recording.startTime,
    recEndTime: states.recording.endTime,
    pauseTimes: states.recording.pauseTimes,
    resumeTimes: states.recording.resumeTimes,
    startTime: states.recording.trimStart || 0,
    endTime:
      states.recording.trimEnd ||
      (states.recording.endTime - states.recording.startTime) / 1000 ||
      100,
  };

  if (defaultstorage === defaultStorages.S3) {
    delete parsedBody.source;
    delete parsedBody.devtools;
  }

  if (!allowTrimming && defaultstorage === defaultStorages.GOOGLE_DRIVE) {
    parsedBody.recordingPreview = states.captured.preview;
  }

  const apiUrl = "create-recording-check";

  const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    method: "POST",
    body: JSON.stringify(parsedBody),
    headers: headers,
  });
  return res;
};

export const createInstantReplayBody = async ({
  states,
  body,
  headers,
  defaultstorage,
}) => {
  const trimStart = body.startTime * 1000 || 0;
  const trimEnd =
    body.endTime * 1000 === body.duration ? 0 : body.endTime * 1000;

  const parsedBody = {
    ...body,
    duration:
      states.recording.duration ||
      (states.recording.endTime - states.recording.startTime) / 1000, // Note: it can not be calculated in background.js as we do not have initial seconds
    pauseTimes: states.recording.pauseTimes,
    resumeTimes: states.recording.resumeTimes,
    startTime: states.recording.trimStart || 0,
    endTime:
      states.recording.trimEnd ||
      (states.recording.endTime - states.recording.startTime) / 1000 ||
      100,

    recStartTime: states.recording.startTime + trimStart,
    recEndTime: states.recording.endTime + trimEnd,
    replayPreview: states.captured.preview,
  };

  const apiUrl = "create-replay-check";

  if (defaultstorage === defaultStorages.S3) {
    delete parsedBody.source;
    delete parsedBody.devtools;
  }

  const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    method: "POST",
    body: JSON.stringify(parsedBody),
    headers: headers,
  });
  return res;
};

export const createScreenshotCheckBody = async ({ body, headers }) => {
  const apiUrl = "create-screenshot-check";
  const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  });
  return res;
};

export const handleS3Calls = async ({
  devtools,
  states,
  responseData,
  headers,
}) => {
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

  let sourceResponse = null;
  if (states.captured.type === captureTypes.INSTANT_REPLAY) {
    sourceResponse = await fetch(`${responseData?.sourceSignedUrl}`, {
      headers: {},
      method: "PUT",
      body: jsonFileIR,
    });
  }

  if (states.captured.type !== captureTypes.INSTANT_REPLAY) {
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

  const updateBody = {
    source: responseData?.sourceSignedUrl?.split("?")[0],
    thumbnail: responseData?.thumbnailSignedUrl?.split("?")[0],
    devtools: responseData?.devtoolsSignedUrl?.split("?")[0],
  };

  const callUpdateCheck =
    devResponse?.status === 200 &&
    sourceResponse?.status === 200 &&
    thumbnailResponse?.status === 200;

  if (callUpdateCheck) {
    await fetch(
      `${API_BASE_URL}/api/checks/update-check-links/${responseData?.checkId}`,
      {
        method: "PUT",
        body: JSON.stringify(updateBody),
        headers: headers,
      }
    );
  }
  return {
    devResponse,
    sourceResponse,
    thumbnailResponse,
    updateBody,
    callUpdateCheck,
  };
};

export const handleTrimCall = async ({body, AuthorizationToken, responseData, headers})=>{
  const requestBody = JSON.stringify({
    ...body,
    jwtToken: AuthorizationToken,
    checkId: responseData?.checkId,
  });

  await fetch(
    `https://us-central1-handy-diorama-423813-e7.cloudfunctions.net/dev-trim`,
    {
      method: "POST",
      headers: headers,
      body: requestBody,
    }
  );
}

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
