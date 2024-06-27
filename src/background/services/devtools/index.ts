import {
  // addTab,
  setDevtoolsActions,
  setDevtoolConsoles,
  setDevtoolsNetworks,
  clearDevtools,
  updateDevtools,
  setTabInfo,
  removeSpecificDevtools,
} from "../../../store/actions";

import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";
import { getCurrentTabDetails } from "../../helper-functions";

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
  //Note: this function can be used to perform some actions on Script Injection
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

export const userActions = async (request, sender) => {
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
        timestamp: request?.details?.timestamp
          ? request.details.timestamp
          : timestamp,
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
      const currentTab = await getCurrentTabDetails(tabId);
      if (!currentTab) return;
      const settings: any = await localStorage.get("settings");
      const state = store.getState();
      const { recording } = state;
      const { devtoolsRecording = false } = settings;
      const timeStamp = Date.now();

      if (recording.isRecording && devtoolsRecording) {
        store.dispatch(setTabInfo(tabId, currentTab, timeStamp));
        userActions(
          {
            details: {
              // @ts-ignore
              event: "tabSwitch",
              tagName: "",
              // @ts-ignore
              id: "",
              // @ts-ignore
              classNames: "",
              switchedTo: currentTab.url,
              tabTitle: currentTab.title,
            },
          },
          { tab: currentTab }
        );
      }
    }
  } catch (error) {
    // More specific error handling
    if (error.message.includes("No tab with id")) {
      console.error(`Tab with id ${tabId} not found.`);
      // Handle the case where the tab is not found, e.g., alert user, return false, etc.
    } else {
      console.error(
        `An unexpected error occurred while recording TabInfo for ${tabId}: ${error.message}`
      );
    }
    // Optionally rethrow the error or return a specific result
    throw error; // Rethrow if you want calling context to know an error happened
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
      return filterDevToolsByTime({
        [initiatorTabId]: devTools?.[initiatorTabId] || {},
      });
    } else if (captured.type === "fullScreen") {
      return filterDevToolsByTime(devTools);
    } else if (captured.type === "instantReplay") {
      // these Devtools need to be filtered
      return filterDevToolsByTime({
        [instantInitiatorTabId]: devTools?.[instantInitiatorTabId] || {},
      });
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

  const { devTools } = states;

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

function filterDevToolsByTime(devTools) {
  const states = store.getState();

  const { recording } = states;

  const { startTime, endTime } = recording;

  // Define a function to check if createdAt is within the specified range
  const isWithinTimeRange = (createdAt) => {
    const createdAtTime = createdAt;
    return createdAtTime >= startTime && createdAtTime <= endTime;
  };

  // Object to store filtered data
  const filteredDevTools = {};

  // Iterate over each ID in devtools
  Object.keys(devTools).forEach((id) => {
    const data = devTools[id];

    // Filter each category (consoles, network, actions, tabsInfo)
    filteredDevTools[id] = {
      consoles: data?.consoles?.length
        ? data.consoles.filter((obj) => isWithinTimeRange(obj.createdAt))
        : [],
      networks: data?.networks?.length
        ? data.networks.filter((obj) => isWithinTimeRange(obj.createdAt))
        : [],
      actions: data?.actions?.length
        ? data.actions.filter((obj) => isWithinTimeRange(obj.createdAt))
        : [],
      tabInfo: data?.tabInfo?.length
        ? data.tabInfo.filter((obj) => isWithinTimeRange(obj.createdAt))
        : [],
    };
  });

  return filteredDevTools;
}

export const removeSpecificTabDevtools = (tabId) => {
  try {
    if (!tabId || tabId === -1) return;

    const states = store.getState();

    const { devTools, recording } = states;

    if (recording.isRecording && recording.mode === "fullScreen") return;

    if (!devTools[tabId]) return;

    store.dispatch(removeSpecificDevtools(tabId));
  } catch (error) {
    console.error(error);
    return;
  }
};

export default {
  consolingLogs,
  receivingRequest,
  scriptInjection,
  userActions,
  receivingResponseBody,
};
