/**
 *
 * Fired when a message is sent from either an extension process (by runtime.sendMessage) or a content script (by tabs.sendMessage).
 *
 */

import allServices from '../../services/index';

export default async function (request, sender, sendResponse) {
  try {
    let result;
    // Handle both 'action' and 'type' properties for backward compatibility
    const serviceKey = request.action || request.type;
    
    // Log incoming messages for debugging
    console.log('[Service Worker] Received message:', { serviceKey, request, sender: sender?.tab?.id });
    
    if (allServices[serviceKey]) {
      result = await allServices[serviceKey](request, sender);
      console.log('[Service Worker] Service executed:', serviceKey, result);
    } else {
      console.warn('[Service Worker] No service found for:', serviceKey);
      result = 'Irregular Event received';
    }
    sendResponse({ data: result });
  } catch (error) {
    console.error('Error handling message:', error);
    sendResponse({ error: 'Internal server error' });
  }
}
