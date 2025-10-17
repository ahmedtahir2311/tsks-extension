/**
 *
 * Fired when the extension is first installed, when the extension is updated to a new version, and when Chrome is updated to a new version.
 *
 */

import localStorage from "../../../utils/localstorage";
import { getExtensionData } from "../../services/settings";

export default async function (details?: chrome.runtime.InstalledDetails) {
  // Only run onboarding flow on fresh install
  if (details && details.reason !== "install") {
    return;
  }
  chrome.tabs.query({}, (tabs) => {
    tabs
      .filter(
        ({ url }) =>
          !url.startsWith("chrome://") &&
          !url?.startsWith("https://chrome.google.com/webstore")
      )
      .forEach((tab) => {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },

          func: () => {
            // @ts-ignore
            delete window.crosscheckExtensionCSLoaded;
            // @ts-ignore
            delete window.crosscheckUIInjectedCSLoaded;
          },
        });
      });
  });
  await getExtensionData();
  // Set onboarded flag and open onboarding page
  await localStorage.set("onboarded", true);
  const url = chrome.runtime.getURL("onboarding.html");
  chrome.tabs.create({ url });
}
