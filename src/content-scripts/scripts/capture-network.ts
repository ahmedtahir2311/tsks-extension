const originalXHROpen = window.XMLHttpRequest.prototype.open;
window.XMLHttpRequest.prototype.open = function (method, url, ...args) {
  this.addEventListener('load', function () {
    try {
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
      console.error(error);
    }
  });
  return originalXHROpen.apply(this, arguments);
};
