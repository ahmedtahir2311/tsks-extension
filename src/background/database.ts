let db = null;

const DB_NAME = 'crosscheck-testDB';
const DB_VERSION = 2; 
const CONSOLES_TABLE = 'consoles';
const NETWORK_TABLE = 'network';
const ACTIONS_TABLE = 'actions';
const TAB_RECORDS_TABLE = 'tab_records';
const INSTANT_REPLAYS_TABLE = 'instant_replays'; 

const initializeDatabase = () => {
  const dbOpenRequest = indexedDB.open(DB_NAME, DB_VERSION);
  dbOpenRequest.onupgradeneeded = (e) => {
    db = dbOpenRequest.result;

    db.createObjectStore(CONSOLES_TABLE, { keyPath: 'tabId' });
    db.createObjectStore(NETWORK_TABLE, { keyPath: 'tabId' });
    db.createObjectStore(ACTIONS_TABLE, { keyPath: 'tabId' });
    db.createObjectStore(TAB_RECORDS_TABLE, { keyPath: 'tabId' });
    db.createObjectStore(INSTANT_REPLAYS_TABLE, { keyPath: 'tabId' }); 
  };

  dbOpenRequest.onsuccess = () => {
    db = dbOpenRequest.result;
  };

  dbOpenRequest.onerror = (e) => {
    db = null;
    console.error('Error Creating Index Db ', dbOpenRequest);
  };
};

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

const getById = (tableName, tabId, permission = 'readwrite') => {
  try {
    const transaction = db.transaction([tableName], permission);
    const tx = transaction.objectStore(tableName);
    
    return new Promise((resolve, reject) => {
      const getByIdRequest = tx.get(tabId);
      
      getByIdRequest.onsuccess = (event) => {
        const result = event.target.result || {};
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
