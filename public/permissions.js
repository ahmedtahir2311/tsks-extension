navigator.mediaDevices
  .getUserMedia({ audio: true, video: true })
  .then(() => {
    // Success! You might want to close the tab
    window.close();
  })
  .catch(() => {
    /* Handle Errors */
  });
