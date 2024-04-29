import { dispatchStore, getStore } from "../common";

export const reduxStore = {
  getStates: async (props) => {
    return await getStore({ get: props });
  },
  dispatch: async (body) => {
    return await dispatchStore(body);
  },
};
