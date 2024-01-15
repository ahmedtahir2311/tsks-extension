import { checkForInjection, filterOutOldData } from "./helper-functions";

const irregularEvents = async (request, sender) => {
  console.log("Irregular Event received", { request, sender });
  return "Irregular Event received";
};

const scriptInjection = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  //   const timestamp = new Date().toISOString();
  console.log("script injected");

  return await db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    ...sender,
  });
};

const consolingLogs = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return await db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    consoles: {
      ...(existingTabData?.consoles || {}),
      [request.type]: [
        ...(existingTabData?.consoles?.[request.type]
          ? filterOutOldData(existingTabData?.consoles[request.type])
          : [] || []),
        { createdAt: timestamp, data: request.args, type: request.type },
      ],
    },
  });
};

const userActions = async (request, sender, db) => {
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
  const existingTabData = request.tabId ? await db.getById(request.tabId) : {};

  const isMatchingURL = await checkForInjection({
    tab: { url: existingTabData.url },
  });

  return isMatchingURL
    ? await db.put({
        tabId: request.tabId,
        ...existingTabData,
        network: filterOutOldData(request.data),
      })
    : null;
};
const receivingResponseBody = async (request, sender, db) => {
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
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  return request.data.type
    ? existingTabData.consoles[request.data.type]
    : JSON.stringify(existingTabData.consoles);
};
const getUserActions = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  return request.data.type
    ? existingTabData.actions.filter((x) => x.event === request.data.type)
    : existingTabData.actions;
};

const getNetworkRequestByType = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  return request.data.type
    ? existingTabData.network.filter((x) => x.type === request.data.type)
    : existingTabData.network;
};

const getInstantReplays = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  return existingTabData.instantReplayEvents;
};
const getMetaInfo = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  delete existingTabData.instantReplayEvents;
  delete existingTabData.network;
  delete existingTabData.actions;
  delete existingTabData.consoles;
  return existingTabData;
};

export {
  irregularEvents,
  scriptInjection,
  consolingLogs,
  userActions,
  sendInstantRecordEvent,
  receivingResponseBody,
  receivingRequest,
  getConsolesByType,
  getUserActions,
  getNetworkRequestByType,
  getInstantReplays,
  getMetaInfo,
};
