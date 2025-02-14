/**
 *
 * Fired when a connection is made from either an extension process or a content script (by runtime.connect).
 *
 */

import devtoolsServices from "../../services/devtools";
import instantReplayServices from "../../services/instant-replay";

export default async function (port) {
  console.log("on connect")
  try {
    if (port.name === "devtools") {
      port.onMessage.addListener(function (request) {
        if (devtoolsServices[request?.action]) {
          devtoolsServices[request?.action](request, port.sender);
        } else if (instantReplayServices[request?.action]) {
          instantReplayServices[request?.action](request, port.sender);
        } else {
          console.warn("No action found", request);
        }
      });
      port.onDisconnect.addListener(function () {
        console.warn("Disconnected", port.sender.tab.id, port.sender.tab.title);
      });
    }
  } catch (error) {
    console.error("Error on-connect", error);
  }
}
