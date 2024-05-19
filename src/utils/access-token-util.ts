export const storeToken = {
  get: () => {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get('accessToken', (data) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(data.accessToken);
        }
      });
    });
  },
  set: (accessToken) => {
    chrome.storage.local.set({ accessToken });
  },
  remove: () => {
    chrome.storage.local.remove('accessToken');
  },
};
