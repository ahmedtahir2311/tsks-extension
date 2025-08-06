import client from "../axios-config";

export function login(body) {
  // return client.post(`/api/extension-auth/login`, body);
  return client.post(`/api/auth/quick-login`, body);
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

export async function getProjects() {
  return client.get("/api/projects").then((res) => {
    console.log("res In Api", res);
    return res.data?.allProjects || [];
  });
}

export async function getCheckTags() {
  return client.get("/api/check-tags").then((res) => {
    console.log("res", res);
    return res.data || [];
  });
}
