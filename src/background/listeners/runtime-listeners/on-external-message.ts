/**
 *
 * Fired when a message is sent from another website or extension (by runtime.sendMessage). Cannot be used in a content script.
 *
 */

import { CROSSCHECK_WEBSITE } from '../../../constants/secrets';
import localStorage from '../../../utils/localstorage';

export default async function (request, sender, sendResponse) {
  console.log("external message")
  if (![CROSSCHECK_WEBSITE].includes(sender.origin)) {
    return null;
  } else {
    try {

      if (request && request.token) {
        const accessToken = await localStorage.get('accessToken');
        console.log("accessToken", accessToken)
        if (typeof accessToken === 'string') {
          return sendResponse({
            success: true,
            message: 'Already Logged In',
          });
        } else {
          localStorage.set('accessToken', request.token);
          chrome.runtime.sendMessage(
            { message: 'AUTH_TOKEN', token: request.token },
            (response) => {
              if (response?.reply) {
                sendResponse({ success: true, message: response.reply });
              }
            }
          );
        }
      }
    } catch (error) {
      console.error('Error handling external message:', error);
      sendResponse({ success: false, message: 'Error handling message' });
    }
    return true;
  }
}
