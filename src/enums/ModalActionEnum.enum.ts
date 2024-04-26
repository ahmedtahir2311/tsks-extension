export enum ModalActionEnum {
  CAPTURE_SCREENSHOT = "captureScreenShot",
  SCREEN_RECORDING = "screenRecording",
  START_SCREEN_RECORDING = "startScreenRecording",
  START_FULL_SCREEN_RECORDING = "startFullScreenRecording",
  PLAY_INSTANT_REPLAYS = "playInstantReplays",
  CAPTURE_FULL_PAGE_SCREENSHOT = "captureFullPageScreenshot",
}
export enum ModalRoutesEnum {
  CAPTURE_SCREENSHOT_MODAL = "/screen-shot",
  CAPTURE_SCREENSHOT_SELECTION = "/screen-shot-selection",
}
export enum ModalSubActionEnum {
  CAPTURE_SCREENSHOT_VISIBLE_AREA = "captureVisibleArea",
  CAPTURE_SCREENSHOT_SELECTION_AREA = "captureSelectionArea",
  CAPTURE_SCREENSHOT_FULL_AREA = "captureFullArea",
}
