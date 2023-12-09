import { filterOutOldData } from './helper-functions';

const irregularEvents = async (request, sender) => {
  console.log('Irregular Event received', { request, sender });
  return 'Irregular Event received';
};

const scriptInjection = async (request, sender, db) => {
  console.log('scriptInjection', { request, sender, db });
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  //   const timestamp = new Date().toISOString();
  return await db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    ...sender,
  });
};
const consolingLogs = async (request, sender, db) => {
  console.log('consolingLogs', { request, sender, db });

  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return await db.put({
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
  console.log('consolingErrors', { request, sender, db });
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
  console.log('consolingWarns', { request, sender, db });
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return await db.put({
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
  console.log('userActions', { request, sender, db });
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return await db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    actions: [
      ...filterOutOldData(existingTabData?.actions || []),
      { createdAt: timestamp, ...request.details },
    ],
  });
};

const sendInstantRecordEvent = async (request, sender, db) => {
  console.log('sendInstantRecordEvent', { request, sender, db });
  // write a service to save the Data of Recording coming from webpage
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return await db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    instantReplayEvents: [
      ...filterOutOldData(existingTabData?.instantReplayEvents || []),
      { createdAt: timestamp, ...request.data },
    ],
  });
};

const receivingRequest = async (request, db) => {
  console.log('receivingRequest', { request, db });
  const existingTabData = request.tabId ? await db.getById(request.tabId) : {};

  return await db.put({
    tabId: request.tabId,
    ...existingTabData,
    network: filterOutOldData(request.data),
  });
};
const receivingResponseBody = async (request, sender, db) => {
  console.log('receivingResponseBody', { request, sender, db });
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};

  const recordIndexToUpdate = existingTabData.network.findIndex(
    (x) => x.method === request.method && x.url === request.url
  );

  // If the record exists, update it with the responseText
  if (recordIndexToUpdate !== -1) {
    existingTabData.network[recordIndexToUpdate].response =
      request.responseText;
  }

  return await db.put({
    tabId: request.tabId,
    ...existingTabData,
  });
};

const getConsolesByType = async (request, sender, db) => {
  console.log('getConsolesByType', { request, sender, db });
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  return request.data.type
    ? existingTabData.consoles[request.data.type]
    : existingTabData.consoles;
};
const getUserActions = async (request, sender, db) => {
  console.log('getUserActions', { request, sender, db });
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  return request.data.type
    ? existingTabData.actions.filter((x) => x.event === request.data.type)
    : existingTabData.actions;
};

const getNetworkRequestByType = async (request, sender, db) => {
  console.log('getNetworkRequestByType', { request, sender, db });
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  return request.data.type
    ? existingTabData.network.filter((x) => x.type === request.data.type)
    : existingTabData.network;
};

const getInstantReplays = async (request, sender, db) => {
  console.log('getInstantReplays', { request, sender, db });
  const existingTabData = sender ? await db.getById(sender) : {};
  return existingTabData.instantReplayEvents;
};

export {
  irregularEvents,
  scriptInjection,
  consolingLogs,
  consolingErrors,
  consolingWarns,
  userActions,
  sendInstantRecordEvent,
  receivingResponseBody,
  receivingRequest,
  getConsolesByType,
  getUserActions,
  getNetworkRequestByType,
  getInstantReplays,
};
