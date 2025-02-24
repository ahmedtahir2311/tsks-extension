let recordedChunks = [];

self.onmessage = (e) => {
  const { type, data } = e.data;

  if (type === "record-chunk") {
    recordedChunks.push(data);
  }

  if (type === "get-recorded-chunks") {
    self.postMessage({ recordedChunks });
    recordedChunks = []; // Clear for next recording
  }
};