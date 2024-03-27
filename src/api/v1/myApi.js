import client from "../axios-config";

export function login(body) {
  return client.post(`/api/extension-auth/login`, body);
}

export function updateExtension(body) {
  return client.put(`/api/extension/update-extension`, body);
}

export function addUrl(body) {
  return client.put(`/api/extension/update-extension-always-allow-urls`, body);
}

export function removeUrl(body) {
  return client.put(`/api/extension/remove-url-from-extension`, body);
}

export const getExtensionData = () => {
  return client.get(`/api/extension/get-extension-data`);
};
export const createChecksAPI = (body) => {
  return client.post(`/api/checks/create-check`, body);
};
export const getPesonalInfo = () => {
  return client.get('api/extension/get-my-data')
}