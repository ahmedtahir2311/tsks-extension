/**
 *
 * Fired when a message is sent from either an extension process (by runtime.sendMessage) or a content script (by tabs.sendMessage).
 *
 */

import allServices from '../../services/index';

export default async function (request, sender, sendResponse) {
  try {
    if (request.type === 'log') console.log('[offscreen]', ...request.data);
    let result;
    if (allServices[request.action]) {
      result = await allServices[request.action](request, sender);
    } else {
      result = 'Irregular Event received';
    }
    // For storage actions, return the result directly (not wrapped in {data: ...})
    if (['saveChunk', 'getChunks', 'clearChunks', 'inspectStorage', 'testStorage', 'getStorageQuota', 'cleanupStorage'].includes(request.action)) {
      sendResponse(result);
    } else {
      sendResponse({ data: result });
    }
  } catch (error) {
    console.error('Error handling message:', error);
    sendResponse({ error: 'Internal server error' });
  }
}
