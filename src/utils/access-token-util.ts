import { ModeEnum } from "../enums/ModeEnums.enum";

export const storeToken = {
  get: () => {
    const isExtension = !Boolean(import.meta.env.Mode === ModeEnum.EXTENSION_UI || import.meta.env.Mode === ModeEnum.INJECTED_UI)
    if (!isExtension) {
      return localStorage.getItem("accessToken");
    } else {
      return new Promise((resolve, reject) => {
        chrome.storage.local.get("accessToken", (data) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(data.accessToken);
          }
        });
      });
    }
  },
  set: (accessToken) => {
    const isExtension = !Boolean(import.meta.env.Mode === ModeEnum.EXTENSION_UI || import.meta.env.Mode === ModeEnum.INJECTED_UI)
    if (!isExtension) {
      localStorage.setItem("accessToken", accessToken);
    } else {
      chrome.storage.local.set({ accessToken });
    }
  },
  remove: () => {
    const isExtension = !Boolean(import.meta.env.Mode === ModeEnum.EXTENSION_UI || import.meta.env.Mode === ModeEnum.INJECTED_UI)
    if (!isExtension) {
      localStorage.removeItem("accessToken");
    } else {
      chrome.storage.local.remove("accessToken");
    }
  }
};


export const storeDataChromeStorage = {
  get: (key) => {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get(key, (data) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(data[key]);
        }
      });
    });
  },
  set: (key, value) => {
    chrome.storage.local.set({ [key]: value });
  },
  remove: (key) => {
    chrome.storage.local.remove(key);
  }
};

