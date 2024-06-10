import {
  // addTab,
  setDevtoolsActions,
  setDevtoolConsoles,
  setDevtoolsNetworks,
} from "../../../store/actions";

import store from "../../../store/store";
import localstorage from "../../../utils/localstorage";
import localStorage from "../../../utils/localstorage";

export const receivingRequest = async (request) => {
  const settings: any = await localStorage.get("settings");
  const duration = settings.replayDuration || 5;

  store.dispatch(
    setDevtoolsNetworks({
      network: request.data,
      tabId: request.tabId,
      duration,
    })
  );
};

const scriptInjection = async (request, sender) => {
  const timeStamp = new Date().getTime();
  // store.dispatch(
  //   addTab({
  //     tabId: sender.tab.id,
  //     timeStamp,
  //     ...sender,
  //   })
  // );
};

const consolingLogs = async (request, sender) => {
  const settings: any = await localStorage.get("settings");
  const duration = settings.replayDuration || 5;
  const timestamp = new Date().getTime();
  store.dispatch(
    setDevtoolConsoles({
      tabId: sender.tab.id,
      duration,
      console: {
        createdAt: timestamp,
        data: request.args,
        type: request.type,
        tabId: sender.tab.id,
      },
    })
  );
};

const userActions = async (request, sender) => {
  const timestamp = new Date().getTime();
  const settings: any = await localStorage.get("settings");
  const duration = settings.replayDuration || 5;
  store.dispatch(
    setDevtoolsActions({
      tabId: sender.tab.id,
      duration,
      action: {
        createdAt: timestamp,
        ...request.details,
        tabId: sender.tab.id,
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

export const getSelectiveDevtools = async () => {
  const settings: any = await localstorage.get("settings");
  const states = store.getState();

  const { devTools, recording, initiatorTabId, extensionState } = states;
  const { instantReplay } = settings;

  if (extensionState === "captured") {
    if (recording.mode === "currentTab") {
      return {
        [initiatorTabId]: devTools[initiatorTabId],
      };
    } else if (recording.mode === "fullScreen") {
      return devTools;
    } else {
      return {};
    }
  } else if (instantReplay) {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentTab = tabs[0];
    // these Devtools need to be filtered
    return {
      [currentTab.id]: devTools?.[currentTab.id] || {},
    };
  } else {
    return {};
  }
};

export default {
  consolingLogs,
  receivingRequest,
  scriptInjection,
  userActions,
  receivingResponseBody,
};
