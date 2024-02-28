import { initializeDatabase, add, put, getById, getAll } from './database';
import { checkForInjection, filterOutOldData } from './helper-functions';

initializeDatabase();

const irregularEvents = async (request, sender) => {
  return 'Irregular Event received';
};

const scriptInjection = async (request, sender) => {
  const existingTabData: any = sender.tab.id ? await getById('tab_records', sender.tab.id) : {};
  return await put('tab_records', {
    tabId: sender.tab.id,
    ...existingTabData,
    ...sender,
  });
};


const consolingLogs = async (request, sender) => {
  const existingTabData: any = await getById('consoles', sender.tab.id) || {};
  const timestamp = new Date().toISOString();

  const updatedConsoles = {
    ...(existingTabData.consoles || {}),
    [request.type]: [
      ...(existingTabData.consoles?.[request.type] ? filterOutOldData(existingTabData.consoles[request.type]) : []),
      { createdAt: timestamp, data: request.args, type: request.type },
    ],
  };

  await put('consoles', { ...existingTabData, tabId: sender.tab.id, consoles: updatedConsoles });
};


const userActions = async (request, sender) => {
  const existingTabData: any = await getById('actions', sender.tab.id) || {};
  const timestamp = new Date().toISOString();

  const updatedActions = [
    ...filterOutOldData(existingTabData.actions || []),
    { createdAt: timestamp, ...request.details },
  ];

  await put('actions', { ...existingTabData, tabId: sender.tab.id, actions: updatedActions });
};


const sendInstantRecordEvent = async (request, sender) => {
  const existingTabData: any = await getById('instant_replays', sender.tab.id) || {};
  const timestamp = new Date().toISOString();

  const updatedInstantReplays = [
    ...filterOutOldData(existingTabData.instantReplayEvents || []),
    { createdAt: timestamp, ...request.data },
  ];

  await put('instant_replays', { ...existingTabData, tabId: sender.tab.id, instantReplayEvents: updatedInstantReplays });
};


const receivingRequest = async (request) => {
  const existingTabData: any = await getById('network', request.tabId) || {};
  const isMatchingURL = checkForInjection({ tab: { url: existingTabData.url } });
  const newData = isMatchingURL ? filterOutOldData(request.data) : null;

  if (isMatchingURL) {
    await put('network', { ...existingTabData, tabId: request.tabId, network: newData });
    return "Updated";
  } else {
    return "Not Updated";
  }
};

const receivingResponseBody = async (request, sender) => {
  const existingTabData: any = await getById('network', sender.tab.id) || {};
  const recordToUpdate = existingTabData.network?.find(x => x.method === request.method && x.url === request.url);

  if (recordToUpdate) {
    recordToUpdate.response = request.responseText;
    await put('network', existingTabData);
    return "Updated";
  }

  return "Record not found";
};


const getConsolesByType = async (request, sender) => {
  const existingTabData: any = sender.tab.id ? await getById('consoles', sender.tab.id) : {};

  return request.data.type
    ? existingTabData.consoles[request.data.type]
    : JSON.stringify(existingTabData.consoles);
};

const getUserActions = async (request, sender) => {
  const existingTabData: any = sender.tab.id ? await getById('actions', sender.tab.id) : {};
  return request.data.type
    ? existingTabData.actions.filter((x) => x.event === request.data.type)
    : existingTabData.actions;
};

const getNetworkRequestByType = async (request, sender) => {
  const existingTabData: any = sender.tab.id ? await getById('network', sender.tab.id) : {};
  return request.data.type
    ? existingTabData.network.filter((x) => x.type === request.data.type)
    : existingTabData.network;
};

const getInstantReplays = async (request, sender) => {
  const existingTabData: any = sender.tab.id ? await getById('instant_replays', sender.tab.id) : {};
  return existingTabData.instantReplayEvents;
};

const getMetaInfo = async (sender) => {
  const existingTabData: any = sender.tab.id ? await getById('tab_records', sender.tab.id) : {};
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
