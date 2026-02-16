import { API_BASE_URL } from '../../../constants/secrets';
import { ModeEnum } from '../../../enums/ModeEnums.enum';
import { getTimestampInSeconds } from '../../helper-functions';
import { indexedDBService } from '../indexeddb';

export const defaultStorages = {
  GOOGLE_DRIVE: 'Google Drive',
  S3: 'S3',
  DEFAULT: 'Default',
};
export const captureTypes = {
  CURRENT_TAB: 'currentTab',
  FULL_SCREEN: 'fullScreen',
  INSTANT_REPLAY: 'instantReplay',
  VISIBLE_SCREENSHOT: 'visibleScreenshot',
  SELECTED_AREA_SCREENSHOT: 'selectedAreaScreenshot',
  FULL_PAGE_SCREENSHOT: 'fullPageScreenshot',
};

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

  const apiUrl = 'create-recording-check';

  const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    method: 'POST',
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

  const apiUrl = 'create-replay-check';

  delete parsedBody.source;
  delete parsedBody.devtools;

  const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    method: 'POST',
    body: JSON.stringify(parsedBody),
    headers: headers,
  });
  return res;
};

export const createScreenshotCheckBody = async ({ body, headers }) => {
  const apiUrl = 'create-screenshot-check';
  const res = await fetch(`${API_BASE_URL}/api/checks/${apiUrl}`, {
    method: 'POST',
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
              recording.duration,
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
              recording.duration,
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
              recording.duration,
            ),
          })),
          tabInfo: data?.tabInfo?.map((tab) => ({
            ...tab,
          })),
        };

        return acc;
      },
      {},
    );
    //converting json string to a file
    const devtoolsJson = JSON.stringify(devtoolsData);
    const blob = new Blob([devtoolsJson], { type: 'application/json' });
    const jsonFile = new File([blob], 'devtools.json', {
      type: 'application/json',
    });

    promises.push(
      fetch(`${responseData?.devtoolsSignedUrl}`, {
        method: 'PUT',
        body: jsonFile,
      }),
    );
  }

  //converting SOURCE json string to a file  in case of instant reply
  const blobIR = new Blob([states?.captured?.source], {
    type: 'application/json',
  });
  const jsonFileIR = new File([blobIR], 'devtools.json', {
    type: 'application/json',
  });

  if (captured.type === captureTypes.INSTANT_REPLAY) {
    promises.push(
      fetch(`${responseData?.sourceSignedUrl}`, {
        headers: {},
        method: 'PUT',
        body: jsonFileIR,
      }),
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
          'Content-Type': 'image/png',
        },
        method: 'PUT',
        body: binaryData,
      }),
    );
  } else if (
    captured.type === captureTypes.FULL_SCREEN ||
    captured.type === captureTypes.CURRENT_TAB
  ) {
    // Get video from IndexedDB instead of captured.source
    try {
      const videoDataUri = await indexedDBService.getVideoAsDataUri();
      const binaryData = decodeBase64Uri(videoDataUri);
      promises.push(
        fetch(`${responseData?.sourceSignedUrl}`, {
          headers: {
            'Content-Type': 'video/mp4',
          },
          method: 'PUT',
          body: binaryData,
        }),
      );
    } catch (error) {
      console.error('Failed to get video from IndexedDB:', error);
      throw new Error(
        `Failed to upload video: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      );
    }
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
        method: 'PUT',
        body: base64ImageData,
        headers: {
          'Content-Type': 'image/png',
        },
      }),
    );
  }

  const [devResponse, sourceResponse, thumbnailResponse] =
    await Promise.all(promises);

  const updateBody = {
    source: responseData?.sourceSignedUrl?.split('?')?.[0] || null,
    ...(responseData?.thumbnailSignedUrl
      ? { thumbnail: responseData.thumbnailSignedUrl.split('?')?.[0] }
      : {}),
    ...(responseData?.devtoolsSignedUrl
      ? { devtools: responseData.devtoolsSignedUrl.split('?')?.[0] }
      : {}),
  };

  await fetch(
    `${API_BASE_URL}/api/checks/update-check-links/${responseData?.checkId}`,
    {
      method: 'PUT',
      body: JSON.stringify(updateBody),
      headers: headers,
    },
  );

  // Clear IndexedDB after successful upload for video recordings
  if (
    captured.type === captureTypes.CURRENT_TAB ||
    captured.type === captureTypes.FULL_SCREEN
  ) {
    try {
      await indexedDBService.clearChunks();
      console.log('IndexedDB cleared after S3 upload');
    } catch (error) {
      console.error('Failed to clear IndexedDB:', error);
    }
  }
};

export const handleTrimCall = async ({
  body,
  AuthorizationToken,
  responseData,
  headers,
  recording,
}) => {
  const videoDataUri = await indexedDBService.getVideoAsDataUri();

  const requestBody = JSON.stringify({
    ...body,
    ...createExtraRecordingBody({ recording }),
    source: videoDataUri,
    jwtToken: AuthorizationToken,
    checkId: responseData?.checkId,
  });

  const trimUrl =
    import.meta.env.MODE === ModeEnum.UNDER_DEVELOPMENT
      ? 'https://us-central1-handy-diorama-423813-e7.cloudfunctions.net/trim-prod'
      : 'https://us-central1-handy-diorama-423813-e7.cloudfunctions.net/trim-prod';

  await fetch(trimUrl, {
    method: 'POST',
    headers: headers,
    body: requestBody,
  });
};

function decodeBase64Uri(base64Uri) {
  const base64 = base64Uri?.split(',')?.[1];
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}
