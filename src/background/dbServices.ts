import { initializeDatabase, add, put, getById, getAll } from './database';
import { checkForInjection, filterOutOldData } from './helper-functions';

initializeDatabase(); // Initialize the database when the module is loaded

const irregularEvents = async (request, sender) => {
  // console.log("Irregular Event received", { request, sender });
  return 'Irregular Event received';
};

const scriptInjection = async (request, sender) => {
  const existingTabData: any = sender.tab.id ? await getById('tab_records', sender.tab.id) : {};
  //   const timestamp = new Date().toISOString();
  // console.log("script injected");


  return await put('tab_records', {
    tabId: sender.tab.id,
    ...existingTabData,
    ...sender,
  });
};

const consolingLogs = async (request, sender) => {
  const existingTabData: any = sender.tab.id ? await getById('consoles', sender.tab.id) : {};

  const timestamp = new Date().toISOString();
  const updatedData = {
    tabId: sender.tab.id,
    ...existingTabData,
    consoles: {
      ...(existingTabData?.consoles || {}),
      [request.type]: [
        ...(existingTabData?.consoles?.[request.type]
          ? filterOutOldData(existingTabData?.consoles[request.type])
          : []),
        { createdAt: timestamp, data: request.args, type: request.type },
      ],
    },
  };
  const result = await put('consoles', updatedData);

  return result;
};

const userActions = async (request, sender) => {
  const existingTabData: any = sender.tab.id ? await getById('actions', sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return await put('actions', {
    tabId: sender.tab.id,
    ...existingTabData,
    actions: [
      ...filterOutOldData(existingTabData?.actions || []),
      { createdAt: timestamp, ...request.details },
    ],
  });
};

const sendInstantRecordEvent = async (request, sender) => {
  // write a service to save the Data of Recording coming from webpage
  const existingTabData: any = sender.tab.id ? await getById('instant_replays', sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return await put('instant_replays', {
    tabId: sender.tab.id,
    ...existingTabData,
    instantReplayEvents: [
      ...filterOutOldData(existingTabData?.instantReplayEvents || []),
      { createdAt: timestamp, ...request.data },
    ],
  });
};

const receivingRequest = async (request) => {
  const existingTabData: any = request.tabId ? await getById('network', request.tabId) : {};
  console.log("receivingRequest exist", existingTabData)
  const isMatchingURL = await checkForInjection({
    tab: { url: existingTabData?.url },
  });
  console.log("receivingRequest is matching", isMatchingURL)
  
  const newData = isMatchingURL ? filterOutOldData(request.data) : null;
  console.log("receivingRequest is new Data", isMatchingURL)
  
  const updatedData = {
    tabId: request.tabId,
    ...existingTabData,
    network: newData, // Assign newData to network
  };
  
  const result = isMatchingURL ? await put('network', updatedData) : null;
  
  console.log("receivingRequest is result", isMatchingURL)
  return result;
};

const receivingResponseBody = async (request, sender) => {
  console.log("first receivingResponseBody", request, sender)
  const existingTabData: any = sender.tab.id ? await getById('network', sender.tab.id) : {};
  console.log("first receivingResponseBody existing data", existingTabData)
  const recordIndexToUpdate = existingTabData?.network?.findIndex(
    (x) => x?.method === request?.method && x?.url === request?.url
  );

  if (recordIndexToUpdate !== -1) {
    existingTabData.network[recordIndexToUpdate].response = request.responseText;
  }

  const result = await put('network', existingTabData); // Update existingTabData without creating a new object

  return result;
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
