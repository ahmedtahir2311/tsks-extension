import {
  // addTab,
  setDevtoolsActions,
  setDevtoolConsoles,
  setDevtoolsNetworks,
  clearDevtools,
  updateDevtools,
  setTabInfo,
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
        tabURL: request.tabURL,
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

export const processTabsInfo = async (tabId: number) => {
  try {
    if (tabId && tabId !== -1) {
      const currentTab = await chrome.tabs.get(tabId);
      const settings: any = await localStorage.get("settings");
      const state = store.getState();
      const { recording } = state;
      const { devtoolsRecording } = settings;
      const timeStamp = Date.now();

      if (recording.isRecording && devtoolsRecording) {
        store.dispatch(setTabInfo(tabId, currentTab, timeStamp));
      }
    }
  } catch (error) {
    console.error(`unable to record TabInfo for ${tabId}`);
  }
};

export const getSelectiveDevtools = () => {
  const states = store.getState();

  const {
    devTools,
    recording,
    initiatorTabId,
    extensionState,
    captured,
    instantInitiatorTabId,
  } = states;

  if (extensionState === "captured") {
    if (captured.type === "currentTab") {
      return {
        [initiatorTabId]: devTools?.[initiatorTabId] || {},
      };
    } else if (captured.type === "fullScreen") {
      return devTools;
    } else if (captured.type === "instantReplay") {
      // these Devtools need to be filtered
      return {
        [instantInitiatorTabId]: devTools?.[instantInitiatorTabId] || {},
      };
    } else {
      return {};
    }
  } else {
    return {};
  }
};

export const clearSelectionDevtools = async () => {
  const settings: any = await localStorage.get("settings");

  const states = store.getState();

  const {
    devTools,
    recording,
    initiatorTabId,
    extensionState,
    captured,
    instantInitiatorTabId,
  } = states;

  const { instantReplay, alwaysEnableUrls, replayDuration } = settings;

  if (!instantReplay) {
    store.dispatch(clearDevtools());
  } else {
    const whitelistedDomains = alwaysEnableUrls;
    const instantReplayTime = replayDuration * 60 * 1000; // in minutes
    const now = Date.now();
    const filteredDevTools = Object.keys(devTools).reduce((acc, id) => {
      const { actions, consoles, network, tabsInfo } = devTools[id];

      const filterItems = (items) => {
        return items
          ? items.filter((item) => {
              const domain = item.tabURL;

              if (
                !domain ||
                !whitelistedDomains.some((url) => domain?.startsWith(url))
              ) {
                return false;
              }

              const timeDifference = now - item.createdAt;
              return timeDifference <= instantReplayTime;
            })
          : [];
      };

      const filteredActions = filterItems(actions);
      const filteredConsoles = filterItems(consoles);
      const filteredNetwork = filterItems(network);

      if (
        filteredActions.length ||
        filteredConsoles.length ||
        filteredNetwork.length
      ) {
        acc[id] = {
          actions: filteredActions,
          consoles: filteredConsoles,
          networks: filteredNetwork,
        };
      }

      return acc;
    }, {});

    store.dispatch(updateDevtools(filteredDevTools));
  }
};

export default {
  consolingLogs,
  receivingRequest,
  scriptInjection,
  userActions,
  receivingResponseBody,
};
