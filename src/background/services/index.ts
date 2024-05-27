import { captureScreenShot } from "./screenshots/visible-area";
import {
  screenshotCropped,
  captureSelectedArea,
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
  stopRecordingFromExtension,
  stopScreenRecording,
  submitScreenShotFromExtension,
  submitVideoFromExtension,
  toggleAudioMic,
  toggleRecording,
  toggleRecordingFromExtension,
} from "./screen-recording/common.recording";
import { createCheck } from "./checks";
import { dispatchStore, getStore } from "./store-state";
import { showInstantReplay, startInstantReplay } from "./instant-replay";
import { getCountDownValue } from "./delay";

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
  toggleRecordingFromExtension,
  stopRecordingFromExtension,
  submitVideoFromExtension,
  submitScreenShotFromExtension,
  stopScreenshotExecutionFullPage,
  screenshotCropped,
  captureSelectedArea,
  captureScreenShot,
  getCountDownValue,
  startInstantReplay,
};
