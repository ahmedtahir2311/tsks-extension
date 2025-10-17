import localStorage from "../../../utils/localstorage";

export default async function () {
  try {
    const onboarded = await localStorage.get("onboarded");
    if (!onboarded) {
      const url = chrome.runtime.getURL("onboarding.html");
      chrome.tabs.create({ url });
    }
  } catch (error) {
    // Fail open to avoid blocking user if storage errors
    const url = chrome.runtime.getURL("onboarding.html");
    chrome.tabs.create({ url });
  }
}


