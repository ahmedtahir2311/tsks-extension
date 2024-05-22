import { captureScreenShot } from './screenshots/visible-area';
import {
  screenshotCropped,
  captureSelectedArea,
} from './screenshots/selected-area';

import {
  captureFullPageScreenshot,
  stopScreenshotExecutionFullPage,
} from './screenshots/full-page';
import { startFullScreenRecording } from './screen-recording/fullscreen-recording';
import { startScreenRecording } from './screen-recording/tab-recording';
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
  toggleMicFromExtension,
  toggleRecording,
  toggleRecordingFromExtension,
} from './screen-recording/common.recording';
import { getPersonalInformation, sendSettingData } from './settings';
import { createCheck } from './checks';
import { dispatchStore, getStore } from './store-state';
import { showInstantReplay } from './instant-replay';

export default {
  captureFullPageScreenshot,
  startFullScreenRecording,
  startScreenRecording,
  stopScreenRecording,
  discardScreenRecording,
  sendSettingData,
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
  toggleMicFromExtension,
  submitVideoFromExtension,
  getPersonalInformation,
  submitScreenShotFromExtension,
  stopScreenshotExecutionFullPage,
  screenshotCropped,
  captureSelectedArea,
  captureScreenShot,
};
