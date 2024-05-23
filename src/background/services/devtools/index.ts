import {
  addTab,
  setDevtoolsActions,
  setDevtoolConsoles,
  setDevtoolsNetworks,
} from "../../../store/actions";

import store from "../../../store/store";

export const receivingRequest = async (request) => {
  store.dispatch(
    setDevtoolsNetworks({
      network: request.data,
      tabId: request.tabId,
      tabURL: request.tabURL,
    })
  );
};

const scriptInjection = async (request, sender) => {
  const timeStamp = new Date().getTime();
  store.dispatch(
    addTab({
      tabId: sender.tab.id,
      timeStamp,
      ...sender,
    })
  );
};

const consolingLogs = async (request, sender) => {
  const timestamp = new Date().getTime();
  store.dispatch(
    setDevtoolConsoles({
      tabId: sender.tab.id,
      console: {
        createdAt: timestamp,
        data: request.args,
        type: request.type,
        tabId: sender.tab.id,
        tabURL: sender.tab.url,
      },
    })
  );
};

const userActions = async (request, sender) => {
  const timestamp = new Date().getTime();
  store.dispatch(
    setDevtoolsActions({
      tabId: sender.tab.id,

      action: {
        createdAt: timestamp,
        ...request.details,
        tabId: sender.tab.id,
        tabURL: sender.tab.url,
      },
    })
  );
};

const receivingResponseBody = async (request, sender) => {
  const tabId = sender.tab.id;

  const recordToUpdate = store
    .getState()
    .devTools?.[tabId]?.networks?.findIndex(
      (x) =>
        x.method === request.method &&
        x.url === request.url &&
        x.tabId === sender.tab.id &&
        Math.abs(x.timeStamp - request.timeStamp) <= 1000
    );
  if (recordToUpdate) {
    // @ts-ignore
    store.getState().devTools[tabId]?.networks?.[recordToUpdate]?.response =
      request?.responseText;
  }
};

export default {
  consolingLogs,
  receivingRequest,
  scriptInjection,
  userActions,
  receivingResponseBody,
};
