const originalXHROpen = window.XMLHttpRequest.prototype.open;

export function restoreXHROpen() {
  window.XMLHttpRequest.prototype.open = originalXHROpen;
}

export function startCapturingNetworkRequests() {
  window.XMLHttpRequest.prototype.open = function (method, url, ...args) {
    console.log("url", url);
    this.timeStamp = new Date().getTime();
    this.addEventListener("load", function () {
      try {
        postMessage(
          {
            type: "RESPONSE_TEXT",
            action: "receivingResponseBody",
            url: url,
            responseText: this?.responseText || "",
            method,
            timeStamp: this.timeStamp,
          },
          "*"
        );
      } catch (error) {
        // console.info(error);
      }
    });
    return originalXHROpen.apply(this, arguments);
  };
}
