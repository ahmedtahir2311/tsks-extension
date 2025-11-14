// Wait for the page to load before requesting permission
document.addEventListener('DOMContentLoaded', () => {
  navigator.mediaDevices
    .getUserMedia({ audio: true })
    .then((stream) => {
      // Success! Stop the stream and close the tab
      stream.getTracks().forEach((track) => track.stop());
      window.close();
    })
    .catch((error) => {
      // Handle errors
      console.error('Error requesting audio permission:', error);
      // Optionally show an error message
      document.body.innerHTML = `
        <div style="padding: 20px; font-family: Arial, sans-serif; text-align: center;">
          <h2>Permission Required</h2>
          <p>Please allow microphone access to use this feature.</p>
          <p>If you denied the permission, please refresh this page and try again.</p>
        </div>
      `;
    });
});
