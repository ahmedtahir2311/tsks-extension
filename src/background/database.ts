let db = null;

const DB_NAME = 'crosscheck-testDB';
const DB_VERSION = 2; // Incremented version number for schema change
const CONSOLES_TABLE = 'consoles';
const NETWORK_TABLE = 'network';
const ACTIONS_TABLE = 'actions';
const TAB_RECORDS_TABLE = 'tab_records';
const INSTANT_REPLAYS_TABLE = 'instant_replays'; // New table added

const initializeDatabase = () => {
  const dbOpenRequest = indexedDB.open(DB_NAME, DB_VERSION);
  dbOpenRequest.onupgradeneeded = (e) => {
    // Accessing the database
    db = dbOpenRequest.result;

    // Creating tables
    db.createObjectStore(CONSOLES_TABLE, { keyPath: 'tabId' });
    db.createObjectStore(NETWORK_TABLE, { keyPath: 'tabId' });
    db.createObjectStore(ACTIONS_TABLE, { keyPath: 'tabId' });
    db.createObjectStore(TAB_RECORDS_TABLE, { keyPath: 'tabId' });
    db.createObjectStore(INSTANT_REPLAYS_TABLE, { keyPath: 'tabId' }); // Adding the new table
  };

  dbOpenRequest.onsuccess = () => {
    db = dbOpenRequest.result;
  };

  dbOpenRequest.onerror = (e) => {
    db = null;
    console.error('Error Creating Index Db ', dbOpenRequest);
  };
};

// Add function
const add = (tableName, payload, permission = 'readwrite') => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([tableName], permission);
    const tx = transaction.objectStore(tableName);
    const addRequest = tx.add({ ...payload });

    addRequest.onsuccess = (event) => {
      resolve(event.target.result);
    };

    addRequest.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

// Put function
const put = (tableName, payload, permission = 'readwrite') => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([tableName], permission);
    const tx = transaction.objectStore(tableName);
    const putRequest = tx.put({ ...payload });

    putRequest.onsuccess = (event) => {
      resolve(event.target.result);
    };

    putRequest.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

// Get by ID function
const getById = (tableName, tabId, permission = 'readwrite') => {
  console.log("table name, tab id", tableName, tabId)
  try {
    const transaction = db.transaction([tableName], permission);
    const tx = transaction.objectStore(tableName);

    return new Promise((resolve, reject) => {
      const getByIdRequest = tx.get(tabId);

      getByIdRequest.onsuccess = (event) => {
        const result = event.target.result || {};
        console.log("result....", result)
        resolve(result);
      };

      getByIdRequest.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (error) {
    console.error(error);
  }
};

// Get all function
const getAll = (tableName, permission = 'readwrite') => {
  try {
    const transaction = db.transaction([tableName], permission);
    const tx = transaction.objectStore(tableName);

    return new Promise((resolve, reject) => {
      const getAllRequest = tx.getAll();

      getAllRequest.onsuccess = (event) => {
        const result = event.target.result || {};
        resolve(result);
      };

      getAllRequest.onerror = (event) => {
        console.error('Record Fetching Failed : ', event.target.error);
        reject(event.target.error);
      };
    });
  } catch (error) {
    console.error(error);
  }
};

export { db, initializeDatabase, add, put, getById, getAll };
