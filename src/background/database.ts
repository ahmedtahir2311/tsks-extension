import browser from 'webextension-polyfill';

const put = async (tableName, payload) => {
  try {
    const result = await browser.storage.local.get([tableName]);
    const tableData = result[tableName] || {};
    tableData[payload.tabId] = payload; // Assuming tabId is your key

    await browser.storage.local.set({ [tableName]: tableData });
    return payload.tabId;
  } catch (error) {
    throw error; // Properly throw the error to be caught by the calling function
  }
};

const getById = async (tableName, tabId) => {
  try {
    const result = await browser.storage.local.get([tableName]);
    const tableData = result[tableName] || {};
    return tableData[tabId] || {}; // Directly return the item or an empty object if not found
  } catch (error) {
    throw error; // Properly throw the error to be caught by the calling function
  }
};

// A function to delete records for a given tabId across all tables
const deleteRecordsByTabId = async (tabId) => {
  // List of all table names (keys) you want to check and potentially delete tabId records from
  const tableNames = [
    'consoles',
    'network',
    'actions',
    'tab_records',
    'instant_replays',
  ];

  try {
    // Fetch all tables data at once
    const allTablesData = await browser.storage.local.get(tableNames);

    // Iterate over each table name
    for (const tableName of tableNames) {
      const tableData = allTablesData[tableName];
      if (tableData && tableData[tabId]) {
        // Delete the record for the tabId
        delete tableData[tabId];

        // Update the table in storage with the modified data
        await browser.storage.local.set({ [tableName]: tableData });
      }
    }
  } catch (error) {
    throw error; // Handle or throw the error appropriately
  }
};

export { put, getById, deleteRecordsByTabId };
