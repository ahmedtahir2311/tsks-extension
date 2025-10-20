import { captureScreenShot } from "./screenshots/visible-area";
import {
  screenshotCropped,
  captureSelectedArea,
  startSelection,
} from "./screenshots/selected-area";

import {
  captureFullPageScreenshot,
  stopScreenshotExecutionFullPage,
} from "./screenshots/full-page";
import { startFullScreenRecording } from "./screen-recording/fullscreen-recording";
import { startScreenRecording } from "./screen-recording/tab-recording";
import {
  discardScreenRecording,
  discardVideo,
  recordingStarted,
  saveVideo,
  saveVideoForTab,
  stopScreenRecording,
  toggleAudioMic,
  toggleVideoCam,
  toggleRecording,
  getInitialSeconds,
  toggleFloatingToolbarState
} from "./screen-recording/common.recording";
import { createCheck } from "./checks";
import { dispatchStore, getStore } from "./store-state";
import { showInstantReplay } from "./instant-replay";
import { getCountDownValue, getCountDownType, getDimensions, pauseCountdown, resumeCountdown, toggleCountdown, getCurrentCountdownValue } from "./delay";
import {
  setInitiatorTab,
  getDeviceInfo,
  getProjectsService,
  getCheckTagsService,
  createProjectService,
  createTagService,
} from "./meta/meta.services";
import { getInitialExtensionState } from "../helper-functions";
import { checkInstantRecordOnSettingUpdate } from "../helpers/instant-reply";
import { saveChunk, getChunks, clearChunks, inspectStorage, testStorage, getStorageQuota, cleanupStorage } from "./storage";

export default {
  captureFullPageScreenshot,
  startFullScreenRecording,
  startScreenRecording,
  stopScreenRecording,
  discardScreenRecording,
  showInstantReplay,
  createCheck,
  saveVideo,
  saveVideoForTab,
  discardVideo,
  recordingStarted,
  toggleRecording,
  toggleAudioMic,
  toggleVideoCam,
  dispatchStore,
  getStore,
  stopScreenshotExecutionFullPage,
  screenshotCropped,
  startSelection,
  captureSelectedArea,
  captureScreenShot,
  getCountDownValue,
  getCountDownType,
  setInitiatorTab,
  getDeviceInfo,
  getInitialSeconds,
  getInitialExtensionState,
  getDimensions,
  pauseCountdown,
  resumeCountdown,
  toggleCountdown,
  getCurrentCountdownValue,
  //instant Record
  checkForInstantRecord: checkInstantRecordOnSettingUpdate,
  getProjects: getProjectsService,
  getCheckTags: getCheckTagsService,
  createProject: createProjectService,
  createTag: createTagService,
  toggleFloatingToolbarState: toggleFloatingToolbarState,
  // Storage services
  saveChunk,
  getChunks,
  clearChunks,
  inspectStorage,
  testStorage,
  getStorageQuota,
  cleanupStorage
};
