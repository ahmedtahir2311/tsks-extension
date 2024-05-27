import {
  addTab,
  setDevtoolsActions,
  setDevtoolConsoles,
  setDevtoolsNetworks,
} from "../../../store/actions";

import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";
import {
  captureNetworkRequests,
  removeNetworkRequestListeners,
} from "../../scripts";

let networkListeners = {};

export const receivingRequest = async (request) => {
  const updatedNetworks = await filterDataAccordingToTime(request.data);

  store.dispatch(
    setDevtoolsNetworks({
      network: updatedNetworks,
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
  const state = store.getState();

  const existingConsoles = state?.devTools?.[sender.tab.id]?.consoles || [];

  const updatedConsoles = await filterDataAccordingToTime(existingConsoles);

  const timestamp = new Date().getTime();

  store.dispatch(
    setDevtoolConsoles({
      tabId: sender.tab.id,
      console: [
        ...(updatedConsoles || []),
        {
          createdAt: timestamp,
          data: request.args,
          type: request.type,
          tabId: sender.tab.id,
          tabURL: sender.tab.url,
        },
      ],
    })
  );
};

const userActions = async (request, sender) => {
  const state = store.getState();

  const existingActions = state?.devTools?.[sender.tab.id]?.actions || [];

  const updatedActions = await filterDataAccordingToTime(existingActions);

  const timestamp = new Date().getTime();

  store.dispatch(
    setDevtoolsActions({
      tabId: sender.tab.id,

      action: [
        ...(updatedActions || []),
        {
          createdAt: timestamp,
          ...request.details,
          tabId: sender.tab.id,
          tabURL: sender.tab.url,
        },
      ],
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

export const filterDataAccordingToTime = async (data) => {
  if (store.getState().isRecording) {
    // this should be changed to localStorage if data is not done
    console.log("is Video Recording is true returning Data ");
    //if screen recording is in progress
    return data;
  } else {
    const settings: any = (await localStorage.get("settings")) || {};

    const now = Date.now();
    const replayDuration = settings?.replayDuration;
    const enabledUrl = settings?.alwaysEnableUrls;

    const newData =
      data?.filter(
        (event) =>
          event?.createdAt &&
          now - event.createdAt <= replayDuration * 60 * 1000
      ) || [];
    console.log("is Video Recording is false returning filtered Data  ");

    return newData;
  }
};

export const startListenerForNetworkRequest = async () => {
  networkListeners = await captureNetworkRequests();
};

export const stopListenerForNetworkRequest = () => {
  removeNetworkRequestListeners(networkListeners);
};

export default {
  consolingLogs,
  receivingRequest,
  scriptInjection,
  userActions,
  receivingResponseBody,
  startListenerForNetworkRequest,
  stopListenerForNetworkRequest,
};
