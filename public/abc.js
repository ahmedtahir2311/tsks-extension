navigator.mediaDevices
  .getUserMedia({ video: true })
  .then(function (stream) {
    const videoElement = document.getElementById('videoElement');
    const pipButton = document.getElementById('pipButton');

    pipButton.addEventListener('click', () => {
      try {
        if (videoElement !== document.pictureInPictureElement) {
          videoElement.requestPictureInPicture();
        } else {
          document.exitPictureInPicture();
        }
      } catch (error) {
        console.error(error);
      }
    });

    if (videoElement) {
      videoElement.srcObject = stream;
      // videoElement.onloadedmetadata = () => {
      //   const event = new MouseEvent('click', {
      //     view: window,
      //     bubbles: true,
      //     cancelable: true,
      //   });
      //   pipButton.dispatchEvent(event);
      // };
    } else {
      console.error('Video element not found');
    }
  })
  .catch(function (err) {
    console.error('Error accessing media devices.', err);
  });
