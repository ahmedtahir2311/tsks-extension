import { filterOutOldData } from "./helper-functions";

const irregularEvents = async (request, sender) => {
  console.log("Irregular Event received", { request, sender });
  return "Irregular Event received";
};

const scriptInjection = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  //   const timestamp = new Date().toISOString();
  return db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    ...sender,
  });
};
const consolingLogs = async (request, sender, db) => {
  const existingTabData = sender.tab.id ? await db.getById(sender.tab.id) : {};
  const timestamp = new Date().toISOString();
  return db.put({
    tabId: sender.tab.id,
    ...existingTabData,
    consoles: {
      ...(existingTabData?.consoles || {}),
      logs: [
        ...filterOutOldData(existingTabData?.consoles?.logs || []),
        { createdAt: timestamp, message: request.args },
      ],
    },
  });
};

export { irregularEvents, scriptInjection, consolingLogs };
