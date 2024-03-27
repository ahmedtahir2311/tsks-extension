const originalXHROpen = window.XMLHttpRequest.prototype.open;

export function restoreXHROpen() {
  window.XMLHttpRequest.prototype.open = originalXHROpen;
}

export function startCapturingNetworkRequests() {
  window.XMLHttpRequest.prototype.open = function (method, url, ...args) {
    this.addEventListener('load', function () {
      try {
        console.info('why was this not printed?');
        const response = JSON.parse(this?.responseText);
        if (response?.data?.length > 0) {
          postMessage(
            {
              type: 'RESPONSE_TEXT',
              action: 'receivingResponseBody',
              url: url,
              responseText: JSON.parse(this?.responseText),
              method,
            },
            '*'
          );
        }
      } catch (error) {
        console.info('why was this printed?', error);
        // return error;
      }
    });
    return originalXHROpen.apply(this, arguments);
  };
}
