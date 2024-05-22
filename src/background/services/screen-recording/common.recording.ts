import {
  capturingState,
  setPauseRecording,
  setRecordingStartTime,
  setResumeRecording,
} from '../../../store/actions';

import store from '../../../store/store';
import { removeRecordingFromTabs } from '../../helper-functions';
import { startDevtoolsCapture, stopDevtoolsCapture } from '../../scripts';

export const stopScreenRecording = (request, sender) => {
  chrome.runtime.sendMessage({
    type: 'stop-recording',
    target: 'offscreen',
  });
};

export const discardScreenRecording = (request, sender) => {
  chrome.runtime.sendMessage({
    type: 'discard-recording',
    target: 'offscreen',
  });
};

export const saveVideo = async (request, sender) => {
  const videoTimes = {
    recStartTime: store.getState().recordingStartTime,
    recEndTime: new Date().getTime(),
    pauseTimes: store.getState().pauseTimes,
    resumeTimes: store.getState().resumeTimes,
  };

  await removeRecordingFromTabs();

  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      stopDevtoolsCapture(tabs[0].id);

      store.dispatch(
        capturingState({
          isRecording: false,
          isPaused: false,
          enableMic: false,
          isRecorded: true,
          captureTabId: tabs[0].id,
          videoURL: request?.data,
          type: 'Recording',
        })
      );

      chrome.tabs.sendMessage(tabs[0].id, {
        action: request.action,
        data: request?.data,
        ...videoTimes,
      });
    }
  );
};

export const saveVideoForTab = async (request, sender) => {
  const states = store.getState();

  const captureTabId = states.capturingState.captureTabId;

  const videoTimes = {
    recStartTime: store.getState().recordingStartTime,
    recEndTime: new Date().getTime(),
    pauseTimes: store.getState().pauseTimes,
    resumeTimes: store.getState().resumeTimes,
  };
  stopDevtoolsCapture(captureTabId);

  store.dispatch(
    capturingState({
      isRecording: false,
      isPaused: false,
      enableMic: false,
      isRecorded: true,
      captureTabId: captureTabId,
      videoURL: request?.data,
      type: 'Recording',
    })
  );

  chrome.tabs.sendMessage(captureTabId, {
    action: 'saveVideo',
    data: request?.data,
    ...videoTimes,
  });
};

export const discardVideo = async (request, sender) => {
  await removeRecordingFromTabs();

  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      stopDevtoolsCapture(tabs[0].id);

      const initialState = {
        //for Recording
        isRecording: false,
        isPaused: false,
        isRecorded: false,
        enableMic: false,
        videoURL: '',
        captureTabId: 0,

        //universal
        isDelayed: false,
        delay: 0,
        type: '',

        //screenshot
        isSelecting: false,
        isCaptured: false,
        capturedUrl: '',
      };
      store.dispatch(
        capturingState({
          initialState,
        })
      );
    }
  );
};

export const recordingStarted = async (request) => {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    store.dispatch(setRecordingStartTime(new Date().getTime()));

    store.dispatch(
      capturingState({
        ...store.getState().capturingState,
        enableMic: request.enableAudio,
      })
    );

    startDevtoolsCapture(
      request.mode === 'tabRecording' ? request.activeTabId : tabs[0].id,
      request.mode
    );
  });
};

export const toggleRecording = async (request, sender) => {
  if (
    store.getState().isScreenCaptureOn &&
    sender.tab.id === store.getState().recordingTabId
  ) {
    chrome.runtime.sendMessage(
      {
        type: 'toggle-recording',
        target: 'offscreen',
      },
      (res) => {
        if (res?.status === 'paused') {
          store.dispatch(setPauseRecording());
          store.dispatch(
            capturingState({
              isRecording: false,
              isPaused: true,
            })
          );
        } else {
          store.dispatch(setResumeRecording());
          store.dispatch(
            capturingState({
              isRecording: true,
              isPaused: false,
            })
          );
        }
      }
    );
  }
};

export const toggleRecordingFromExtension = async (request, sender) => {
  const recordingTabId = store.getState().recordingTabId;
  return await chrome.tabs.sendMessage(recordingTabId, {
    action: 'toggleRecording',
  });
};

export const submitVideoFromExtension = async (request, sender) => {
  const recordingTabId = store.getState().recordingTabId;

  return await chrome.tabs.sendMessage(recordingTabId, {
    action: 'submitVideo',
  });
};

export const submitScreenShotFromExtension = async (request, sender) => {
  const recordingTabId = store.getState().capturingState.captureTabId;

  return await chrome.tabs.sendMessage(recordingTabId, {
    action: 'submitScreenShot',
  });
};

export const stopRecordingFromExtension = async (request, sender) => {
  const recordingTabId = store.getState().recordingTabId;
  await chrome.tabs.sendMessage(recordingTabId, {
    action: 'stopRecording',
  });
};

export const toggleAudioMic = async () => {
  const micPerm = await checkMicrophonePermission();
  if (!micPerm) {
    chrome.tabs.create({
      url: chrome.runtime.getURL('permissions.html'),
    });
  }
  chrome.runtime.sendMessage({
    type: 'toggle-audio-mic',
    target: 'offscreen',
  });

  const state = store.getState();
  const enableMic = state.capturingState.enableMic;

  store.dispatch(
    capturingState({
      enableMic: !enableMic,
    })
  );
};

export const toggleMicFromExtension = async () => {
  const recordingTabId = store.getState().recordingTabId;
  await chrome.tabs.sendMessage(recordingTabId, {
    action: 'audioPermission',
  });
};

async function checkMicrophonePermission() {
  try {
    // @ts-ignore
    const result = await navigator.permissions.query({ name: 'microphone' });

    if (result.state === 'granted') {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    console.error('Error checking microphone permission:', error);
    return false;
  }
}
