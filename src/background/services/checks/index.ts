import { discardRecording } from '../../../store/actions';
import store from '../../../store/store';
import localStorage from '../../../utils/localstorage';
import { getLocation } from '../../helper-functions';
import { clearSelectionDevtools, getSelectiveDevtools } from '../devtools';
import { ensureOffscreenDocument } from '../../helpers/off-screen';
import {
  captureTypes,
  createInstantReplayBody,
  createRecordingCheckBody,
  createScreenshotCheckBody,
  handleS3Calls,
  handleTrimCall,
} from './helpers';

// IndexedDB configuration for clearing
const DB_NAME = 'VideoRecordingDB';
const DB_VERSION = 1;
const STORE_NAME = 'videoChunks';

// Initialize IndexedDB
const initDB = async () => {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
};

// Clear video chunks from IndexedDB
const clearVideoChunks = async () => {
  const db = await initDB();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();
    request.onsuccess = () => {
      console.log('IndexedDB video chunks cleared');
      resolve();
    };
    request.onerror = () => reject(request.error);

    // Close connection when transaction completes
    transaction.oncomplete = () => {
      db.close();
    };
    transaction.onerror = () => {
      db.close();
    };
  });
};

export const createCheck = async (request, sender) => {
  try {
    const location = await getLocation();

    // Get local storage data
    const settings: any = (await localStorage.get('settings')) || {};

    const token = await localStorage.get('accessToken');

    const { devtoolsRecording: allowDevToolsRecording } = settings;

    const states: any = store.getState();
    const { captured = {}, recording = {} } = states || {};
    const {
      projectId = null,
      tagIds = [],
      title = '',
      isPublic = false,
      comments = [],
      files = [],
    } = captured || {};
    const generalInfo: any = captured.deviceInfo;

    const AuthorizationToken = token;
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = AuthorizationToken;
    }

    const endStartDiff = (recording?.endTime - recording?.startTime) / 1000;
    const trimmedVideoStartTime = recording?.trimStart || 0;
    const trimmedVideoEndTime = recording?.trimEnd || endStartDiff || 100;
    const trimmedTimeDiff = trimmedVideoEndTime - trimmedVideoStartTime;
    const duration = recording?.duration || trimmedTimeDiff; // Both Duration and trimmedTimeDiff will always be equal

    const allowTrimming = Math.abs(duration - recording?.fullDuration) > 1.5;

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
      shouldCreatePublicLink: settings.linkType === 'Public',
      type: captured?.type,
      // source: captured?.source,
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
      files,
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

      // Clear IndexedDB directly for video recordings (trimming & instant replay cases)
      if (
        ((captured?.type === captureTypes.CURRENT_TAB ||
          captured?.type === captureTypes.FULL_SCREEN) &&
          allowTrimming) ||
        captured?.type === captureTypes.INSTANT_REPLAY
      ) {
        try {
          await clearVideoChunks();
          console.log('IndexedDB cleared after check creation');
        } catch (error) {
          console.error('Failed to clear IndexedDB:', error);
        }
      }

      ensureOffscreenDocument(
        () => {
          chrome.runtime.sendMessage(
            {
              target: 'offscreen',
              type: 'copy-to-clipboard',
              data: responseData?.link,
            },
            (response) => {
              if (response?.msg) {
                console.log(response.msg);
              }
            }
          );
        },
        {
          reasons: ['CLIPBOARD'],
          justification: 'Copy check link to clipboard after creation',
        }
      );

      if (settings?.openInNewTab)
        chrome.tabs.create({ url: responseData?.link, active: false });
      return { msg: `${responseData?.msg} and link copy to Clipboard` };
    } else {
      const errorMessage =
        Object?.values(responseData?.error || {})?.[0] || 'Network Error'; // Extract the error message
      return { error: errorMessage };
    }
  } catch (error) {
    return { error: error.message };
  }
};
