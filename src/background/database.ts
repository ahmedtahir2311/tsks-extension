let db = null;
// let dbOperationQueue = [];

const DB_NAME = "crosscheck-testDB";
const DB_VERSION = 1;
const TABLE_NAME = "tabs_records";

// const enqueueDbOperation = (operation) => {
//   dbOperationQueue.push(operation);
//   if (dbOperationQueue.length === 1) {
//     // If this is the only operation in the queue, execute it immediately
//     executeNextOperation();
//   }
// };

// const executeNextOperation = () => {
//   if (dbOperationQueue.length === 0) {
//     return; // Queue is empty
//   }

//   const currentOperation = dbOperationQueue[0];
//   // Execute the operation and wait for it to complete
//   currentOperation()
//     .then(() => {
//       // Remove the completed operation from the queue
//       dbOperationQueue.shift();
//       // Execute the next operation in the queue
//       executeNextOperation();
//     })
//     .catch((error) => {
//       console.error("Error executing DB operation:", error);
//       // Remove the failed operation and continue with the next
//       dbOperationQueue.shift();
//       executeNextOperation();
//     });
// };

const initializeDatabase = () => {
  const dbOpenRequest = indexedDB.open(DB_NAME, DB_VERSION);
  dbOpenRequest.onupgradeneeded = (e) => {
    //Making a Table
    db = dbOpenRequest.result;
    db.createObjectStore(TABLE_NAME, {
      keyPath: "tabId",
      // autoIncrement: true,
    });
  };
  dbOpenRequest.onsuccess = () => {
    db = dbOpenRequest.result;

    //Opening a Transaction
    const transaction = db.transaction([TABLE_NAME], "readwrite");
    const tabs_records = transaction.objectStore(TABLE_NAME);
    db.tabs_records = tabs_records;

    //making a Generic Add Function
    db.add = (payload, tableName = TABLE_NAME, permission = "readwrite") => {
      const transaction = db.transaction([tableName], permission);
      const tx = transaction.objectStore(tableName);

      // Adding Results
      return new Promise((resolve, reject) => {
        const addRequest = tx.add({ ...payload });

        // On Success
        addRequest.onsuccess = (event) => {
          resolve(event.target.result);
        };

        // On Error
        addRequest.onerror = (event) => {
          reject(event.target.error);
        };
      });
    };

    //making a Generic Put Function
    db.put = (payload, tableName = TABLE_NAME, permission = "readwrite") => {
      // Wrap the operation in a function that returns a promise
      // const operation = () => {
      //   return new Promise((resolve, reject) => {
      //     const transaction = db.transaction([tableName], permission);
      //     const tx = transaction.objectStore(tableName);
      //     const putRequest = tx.put({ ...payload });

      //     putRequest.onsuccess = (event) => {
      //       resolve(event.target.result);
      //     };

      //     putRequest.onerror = (event) => {
      //       reject(event.target.error);
      //     };
      //   });
      // };

      // // Add this operation to the queue instead of executing it directly
      // enqueueDbOperation(operation);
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

    //making a Generic for getById #tabId passed
    db.getById = (tabId, tableName = TABLE_NAME, permission = "readwrite") => {
      try {
        //Opening a Tranction
        const transaction = db.transaction([tableName], permission);
        const tx = transaction.objectStore(tableName);
        //onSuccess
        return new Promise((resolve, reject) => {
          const getByIdRequest = tx.get(tabId);

          // onSuccess
          getByIdRequest.onsuccess = (event) => {
            const result = event.target.result || {};
            resolve(result);
          };

          // onError
          getByIdRequest.onerror = (event) => {
            reject(event.target.error);
          };
        });
      } catch (error) {
        console.error(error);
      }
    };

    //making a Generic for GetAll Function  #tabId not passed
    db.getAll = (tableName = TABLE_NAME, permission = "readwrite") => {
      try {
        const transaction = db.transaction([tableName], permission);
        const tx = transaction.objectStore(tableName);

        return new Promise((resolve, reject) => {
          const getAllRequest = tx.getAll();
          //onSuccess
          getAllRequest.onsuccess = (event) => {
            const result = event.target.result || {};
            resolve(result);
          };
          //onFailed
          getAllRequest.onerror = (event) => {
            console.error("Record Fetching Failed : ", event.target.error);
            reject(event.target.error);
          };
        });
      } catch (error) {
        console.error(error);
      }
    };
  };

  dbOpenRequest.onerror = (e) => {
    db = null;
    console.error("Error Creating Index Db ", dbOpenRequest);
  };
};

export { db, initializeDatabase };
