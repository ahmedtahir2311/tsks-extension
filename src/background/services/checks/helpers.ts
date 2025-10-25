import { API_BASE_URL } from "../../../constants/secrets";
import { ModeEnum } from "../../../enums/ModeEnums.enum";
import { reduxStore } from "../../../utils/redux-store.util";
import { getTimestampInSeconds } from "../../helper-functions";

export const defaultStorages = {
  GOOGLE_DRIVE: "Google Drive",
  S3: "S3",
  DEFAULT: "Default",
};
export const captureTypes = {
  CURRENT_TAB: "currentTab",
  FULL_SCREEN: "fullScreen",
  INSTANT_REPLAY: "instantReplay",
  VISIBLE_SCREENSHOT: "visibleScreenshot",
  SELECTED_AREA_SCREENSHOT: "selectedAreaScreenshot",
  FULL_PAGE_SCREENSHOT: "fullPageScreenshot",
};

export const isDefaultStorageSelected = (defaultStorage) =>
  defaultStorage === defaultStorages.DEFAULT ||
  defaultStorage === defaultStorages.S3;

  async function rebuildVideoFromChunks(allChunks) {
    console.log("rebuilding video from chunks", allChunks)
  
    const binaryParts = allChunks.map((chunk, i) => {
      console.log("chunk", chunk)
      const base64 = chunk.split(",")[1];
      const binary = atob(base64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let j = 0; j < len; j++) bytes[j] = binary.charCodeAt(j);
      console.log(`[chunk ${i}] ${len} bytes`);
      return bytes;
    });
  
    const totalLen = binaryParts.reduce((acc, arr) => acc + arr.length, 0);
    const merged = new Uint8Array(totalLen);
    let offset = 0;
    for (const part of binaryParts) {
      merged.set(part, offset);
      offset += part.length;
    }
  
    console.log("Merged byte length:", totalLen);
    console.log("merged", merged)
    return merged;
  }
const createExtraRecordingBody = ({ recording }) => {
  return {
    duration:
      recording.duration || (recording.endTime - recording.startTime) / 1000, // Note: it can not be calculated in background.js as we do not have initial seconds
    recStartTime: recording.startTime,
    recEndTime: recording.endTime,
    pauseTimes: recording.pauseTimes,
    resumeTimes: recording.resumeTimes,
    startTime: recording.trimStart || 0,
    endTime:
      recording.trimEnd ||
      (recording.endTime - recording.startTime) / 1000 ||
      100,
  };
};

export const createRecordingCheckBody = async ({ states, body, headers }) => {
  const { recording } = states;
  const parsedBody = {
    ...body,
    ...createExtraRecordingBody({ recording }),
  };

  delete parsedBody.source;
  delete parsedBody.devtools;

  const apiUrl = "create-recording-check";

  const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    method: "POST",
    body: JSON.stringify(parsedBody),
    headers: headers,
  });
  return res;
};

export const createInstantReplayBody = async ({ states, body, headers }) => {
  const { recording, captured } = states;

  const endTime =
    recording.trimEnd ||
    (recording.endTime - recording.startTime) / 1000 ||
    100;

  const trimStart = recording.startTime * 1000 || 0;

  const trimEnd =
    endTime * 1000 === recording.duration ? 0 : recording.endTime * 1000;

  states.recording.trimStart || 0;
  const parsedBody = {
    ...body,
    duration:
      recording.duration || (recording.endTime - recording.startTime) / 1000, // Note: it can not be calculated in background.js as we do not have initial seconds
    pauseTimes: recording.pauseTimes,
    resumeTimes: recording.resumeTimes,
    startTime: recording.trimStart || 0,
    endTime: endTime,

    recStartTime: recording.startTime + trimStart,
    recEndTime: recording.endTime + trimEnd,
    replayPreview: captured.preview,
  };

  const apiUrl = "create-replay-check";

  delete parsedBody.source;
  delete parsedBody.devtools;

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
  allowDevToolsRecording,
}) => {
  try{
  const { recording, captured } = states;
  const promises = [];
  if (allowDevToolsRecording) {
    //  processing the devtools
    const devtoolsData = Object.entries(devtools).reduce(
      (acc, [tabId, data]: any) => {
        acc[tabId] = {
          networks: data?.networks?.map((network) => ({
            ...network,
            second: getTimestampInSeconds(
              network.createdAt,
              recording.startTime,
              recording.endTime,
              recording.pauseTimes,
              recording.resumeTimes,
              recording.trimStart || 0,
              recording.trimEnd ||
                (recording.endTime - recording.startTime) / 1000 ||
                100, ////trim end time
              recording.duration
            ),
          })),
          actions: data?.actions?.map((action) => ({
            ...action,
            second: getTimestampInSeconds(
              action.createdAt,
              recording.startTime,
              recording.endTime,
              recording.pauseTimes,
              recording.resumeTimes,
              recording.trimStart || 0,
              recording.trimEnd ||
                (recording.endTime - recording.startTime) / 1000 ||
                100, ////trim end time
              recording.duration
            ),
          })),
          consoles: data?.consoles?.map((console) => ({
            ...console,
            second: getTimestampInSeconds(
              console.createdAt,
              recording.startTime,
              recording.endTime,
              recording.pauseTimes,
              recording.resumeTimes,
              recording.trimStart || 0,
              recording.trimEnd ||
                (recording.endTime - recording.startTime) / 1000 ||
                100, ////trim end time
              recording.duration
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

    promises.push(
      fetch(`${responseData?.devtoolsSignedUrl}`, {
        method: "PUT",
        body: jsonFile,
      })
    );
  }
console.log("captured", captured)
  
  if (captured.type === captureTypes.INSTANT_REPLAY) {
    //converting SOURCE json string to a file  in case of instant reply
    const blobIR = new Blob([states?.captured?.source], {
      type: "application/json",
    });
    const jsonFileIR = new File([blobIR], "devtools.json", {
      type: "application/json",
    });
    promises.push(
      fetch(`${responseData?.sourceSignedUrl}`, {
        headers: {},
        method: "PUT",
        body: jsonFileIR,
      })
    );
  } else if (
    captured.type === captureTypes.VISIBLE_SCREENSHOT ||
    captured.type === captureTypes.SELECTED_AREA_SCREENSHOT ||
    captured.type === captureTypes.FULL_PAGE_SCREENSHOT
  ) {
    const binaryData = decodeBase64Uri(captured.source);
    promises.push(
      fetch(`${responseData?.sourceSignedUrl}`, {
        headers: {
          "Content-Type": "image/png",
        },
        method: "PUT",
        body: binaryData,
      })
    );
  } else if (captured.type === captureTypes.FULL_SCREEN || captured.type === captureTypes.CURRENT_TAB) {
    const total = captured?.total;
    const allChunks = [];
    for (let i = 0; i < total; i++) {
      const chunk = states[`videoChunks-${i}`]

      if (chunk) allChunks.push(chunk);
    }
    const binaryData =await rebuildVideoFromChunks(allChunks);
    promises.push(
      fetch(`${responseData?.sourceSignedUrl}`, {
        headers: {
          "Content-Type": "video/mp4",
        },
        method: "PUT",
        body: binaryData,
      })
    );
  }

  if (
    !(
      captured.type === captureTypes.VISIBLE_SCREENSHOT ||
      captured.type === captureTypes.SELECTED_AREA_SCREENSHOT ||
      captured.type === captureTypes.FULL_PAGE_SCREENSHOT
    )
  ) {
    const base64ImageData = decodeBase64Uri(captured.preview);
    promises.push(
      fetch(`${responseData?.thumbnailSignedUrl}`, {
        method: "PUT",
        body: base64ImageData,
        headers: {
          "Content-Type": "image/png",
        },
      })
    );
  }

  const [devResponse, sourceResponse, thumbnailResponse] = await Promise.all(
    promises
  );

  const updateBody = {
    source: responseData?.sourceSignedUrl?.split("?")[0],
    thumbnail: responseData?.thumbnailSignedUrl?.split("?")[0],
    devtools: responseData?.devtoolsSignedUrl?.split("?")[0],
  };

  const callUpdateCheck = true;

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
} catch (error) {
  console.error("Error handling S3 calls:", error);
}
finally {
  console.log("S3 calls completed");
}
};

export const handleTrimCall = async ({
  body,
  AuthorizationToken,
  responseData,
  headers,
  recording,
}) => {
  const requestBody = JSON.stringify({
    ...body,
    ...createExtraRecordingBody({ recording }),
    jwtToken: AuthorizationToken,
    checkId: responseData?.checkId,
  });

  const trimUrl =
    import.meta.env.MODE === ModeEnum.UNDER_DEVELOPMENT
      ? "https://us-central1-handy-diorama-423813-e7.cloudfunctions.net/dev-trim"
      : "https://us-central1-handy-diorama-423813-e7.cloudfunctions.net/trim-prod";

  await fetch(trimUrl, {
    method: "POST",
    headers: headers,
    body: requestBody,
  });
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

export const base64ToUrl = (base64) => {
  const byteCharacters = atob(base64.split(",")[1]); // Decode Base64
  const byteNumbers = new Array(byteCharacters.length)
    .fill(0)
    .map((_, i) => byteCharacters.charCodeAt(i));
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: "image/png" }); // Change type if needed
  return URL.createObjectURL(blob);
};
