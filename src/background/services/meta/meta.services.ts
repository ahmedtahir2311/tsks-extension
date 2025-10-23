import { API_BASE_URL } from "../../../constants/secrets";
import {
  setInitiatorInitiatorTabId,
  setInitiatorTabId,
} from "../../../store/actions";
import store from "../../../store/store";
import localstorage from "../../../utils/localstorage";
import { getLocation } from "../../helper-functions";

export async function setInitiatorTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const activeTab = tabs[0];
  if (!activeTab) {
    return null;
  }
  store.dispatch(setInitiatorTabId(activeTab?.id));

  return activeTab?.id;
}
export async function setInstantInitiatorTab(tabId) {
  store.dispatch(setInitiatorInitiatorTabId(tabId));

  return tabId;
}

export async function getDeviceInfo() {
  try {
    const deviceInfo = store.getState().captured.deviceInfo;

    const location = await getLocation();

    return { ...deviceInfo, location };
  } catch (error) {
    console.error(error);
    return {};
  }
}

export async function getProjectsService() {
  const token = await localstorage.get("accessToken");
  const user = (await localstorage.get("user")) as any;

  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = token;
    headers["last-accessed-workspace"] = user?.lastAccessedWorkspace;
  }
  const apiUrl = "projects";
  const res = await fetch(`${API_BASE_URL}/api/${apiUrl}`, {
    method: "GET",
    headers: headers,
  });
  const data = await res.json();
  return data;
}
export async function getCheckTagsService() {
  const token = await localstorage.get("accessToken");
  const user = (await localstorage.get("user")) as any;

  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = token;
    headers["last-accessed-workspace"] = user?.lastAccessedWorkspace;
  }
  const apiUrl = "check-tags";
  const res = await fetch(`${API_BASE_URL}/api/${apiUrl}`, {
    method: "GET",
    headers: headers,
  });
  const data = await res.json();
  return data;
}

export async function createProjectService(body) {
  const token = await localstorage.get("accessToken");
  const user = (await localstorage.get("user")) as any;

  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = token;
    headers["last-accessed-workspace"] = user?.lastAccessedWorkspace;
  }
  const apiUrl = "projects";
  const res = await fetch(`${API_BASE_URL}/api/${apiUrl}`, {
    method: "POST",
    headers: headers,
    body: JSON.stringify(body.data),
  });
  const data = await res.json();
  return data;
}

export async function createTagService(body) {
  const token = await localstorage.get("accessToken");
  const user = (await localstorage.get("user")) as any;

  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = token;
    headers["last-accessed-workspace"] = user?.lastAccessedWorkspace;
  }
  const apiUrl = "check-tags";
  const res = await fetch(`${API_BASE_URL}/api/${apiUrl}`, {
    method: "POST",
    headers: headers,
    body: JSON.stringify(body.data),
  });
  const data = await res.json();
  if (data?.status === 401 || data?.status === 403 || data?.status === 502) {
    // logout
    await localstorage.remove("accessToken");
    await localstorage.remove("user");
    await localstorage.remove("refreshToken");
    await localstorage.remove("userSettings");
  }
  return data;
}
