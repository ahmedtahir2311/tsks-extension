const put = async (tableName, payload) => {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([tableName], (result) => {
      const tableData = result[tableName] || {};
      tableData[payload.tabId] = payload; // Assuming tabId is your key

      chrome.storage.local.set({ [tableName]: tableData }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(payload.tabId);
        }
      });
    });
  });
};

const getById = async (tableName, tabId) => {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([tableName], (result) => {
      const tableData = result[tableName] || {};
      const item = tableData[tabId] || {};

      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(item);
      }
    });
  });
};

export { put, getById };
