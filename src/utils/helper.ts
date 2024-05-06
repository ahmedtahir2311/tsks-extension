import { updateDeviceInfo } from "../common";

export function debounce(func, delay) {
  let timeoutId;
  return function () {
    const context = this;
    const args = arguments;
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(context, args);
    }, delay);
  };
}

export const checkForDeviceInfo = async (deviceInfo) => {
  const { browser, device, location, networkSpeed, url, viewPortSize } =
    deviceInfo;

  if (browser && device && location && networkSpeed && url && viewPortSize) {
    return { browser, device, location, networkSpeed, url, viewPortSize };
  } else {
    const res = await updateDeviceInfo();
    return (res as any)?.data;
  }
};
