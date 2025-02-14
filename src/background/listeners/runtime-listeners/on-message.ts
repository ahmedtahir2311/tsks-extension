/**
 *
 * Fired when a message is sent from either an extension process (by runtime.sendMessage) or a content script (by tabs.sendMessage).
 *
 */

import allServices from '../../services/index';

export default async function (request, sender, sendResponse) {
  console.log("on message ")
  try {
    let result;
    if (allServices[request.action]) {
      result = await allServices[request.action](request, sender);
    } else {
      result = 'Irregular Event received';
    }
    sendResponse({ data: result });
  } catch (error) {
    console.error('Error handling message:', error);
    sendResponse({ error: 'Internal server error' });
  }
}
