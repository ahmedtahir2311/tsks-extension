// authUtils.js

import { ModeEnum } from "../enums/ModeEnums.enum";

export const handleAuth = async (accessToken, setAccessToken, setAuthHeader) => {
  if (import.meta.env.MODE === ModeEnum.EXTENSION_UI || import.meta.env.MODE === ModeEnum.INJECTED_UI) {
    localStorage.setItem("accessToken", accessToken);
    setAccessToken(accessToken);
    setAuthHeader(accessToken);
  } else {
    await handleTokenRetrieval(setAccessToken, setAuthHeader);
  }
};

const handleTokenRetrieval = async (setAccessToken, setAuthHeader) => {
  chrome.storage.local.get('accessToken', (extensionData) => {
    const accessToken = extensionData.accessToken;
    if (accessToken) {
      setAccessToken(accessToken);
      setAuthHeader(accessToken);
    }
  });

  const messageListener = (message, sender, sendResponse) => {
    if (message.message === 'AUTH_TOKEN') {
      const accessToken = message.token;
      chrome.storage.local.set({ accessToken }, () => {
        setAccessToken(accessToken);
        setAuthHeader(accessToken);
      });
      sendResponse({ reply: 'Login success' });
    }
    return true;
  };
  chrome.runtime.onMessage.addListener(messageListener);
};
