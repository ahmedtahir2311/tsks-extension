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
  toggleRecording,
  getInitialSeconds,
  toggleVideoCam,
  // cameraStreamData
} from "./screen-recording/common.recording";
import { createCheck } from "./checks";
import { dispatchStore, getStore } from "./store-state";
import { showInstantReplay } from "./instant-replay";
import { getCountDownValue, getCountDownType, getDimensions } from "./delay";
import { setInitiatorTab, getDeviceInfo } from "./meta/meta.services";
import { getInitialExtensionState } from "../helper-functions";
import { checkInstantRecordOnSettingUpdate } from "../helpers/instant-reply";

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
  //instant Record
  checkForInstantRecord: checkInstantRecordOnSettingUpdate,
  toggleVideoCam,
  // cameraStreamData
};
