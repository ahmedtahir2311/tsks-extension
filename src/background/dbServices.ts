import { filterOutOldData } from "./helper-functions";

const irregularEvents = async (request, sender) => {
  console.log("Irregular Event received", { request, sender });
  return "Irregular Event received";
};

const scriptInjection = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  //   const timestamp = new Date().toISOString();
  return db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    ...sender,
  });
};
const consolingLogs = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    consoles: {
      ...(existingTabData?.consoles || {}),
      logs: [
        ...filterOutOldData(existingTabData?.consoles?.logs || []),
        { createdAt: timestamp, request: request.args },
      ],
    },
  });
};
const consolingErrors = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    consoles: {
      ...(existingTabData?.consoles || {}),
      errors: [
        ...filterOutOldData(existingTabData?.consoles?.errors || []),
        { createdAt: timestamp, request: request.args },
      ],
    },
  });
};
const consolingWarns = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    consoles: {
      ...(existingTabData?.consoles || {}),
      warns: [
        ...filterOutOldData(existingTabData?.consoles?.warns || []),
        { createdAt: timestamp, request: request.args },
      ],
    },
  });
};
const userActions = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    actions: [
      ...filterOutOldData(existingTabData?.actions || []),
      { createdAt: timestamp, ...request.details },
    ],
  });
};

const sendInstantRecordEvent = async (request, sender, db) => {
  //write a service to save the Data of Recording coming from webpage
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    instantReplay: [
      ...filterOutOldData(existingTabData?.instantReplay || []),
      { createdAt: timestamp, ...request.data },
    ],
  });
};

const getConsolesByType = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  return request.data.type
    ? existingTabData.consoles[request.data.type]
    : existingTabData.consoles;
};
const getUserActions = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  return request.data.type
    ? existingTabData.actions.filter((x) => x.event === request.data.type)
    : existingTabData.actions;
};

const receivingRequest = async (request, db) => {
  console.log(request);
  const existingTabData = request.data.tabId
    ? await db.getById(request.data.tabId)
    : {};

  db.put({
    tabId: request.data.tabId,
    ...existingTabData,
    network: filterOutOldData(request.data.tabRequests[request.data.tabId]),
  });
};
const receivingResponseBody = async (request, sender, db) => {
  console.log(request);
};

export {
  irregularEvents,
  scriptInjection,
  consolingLogs,
  consolingErrors,
  consolingWarns,
  userActions,
  sendInstantRecordEvent,
  getConsolesByType,
  getUserActions,
  receivingResponseBody,
  receivingRequest,
};
