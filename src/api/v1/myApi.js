import client from "../axios-config";

export function login(body) {
  return client.post(`/api/auth/login`, body);
}

export const getExtensionData = () => {
  return client.get(`/api/extension/get-extension-data`);
};
