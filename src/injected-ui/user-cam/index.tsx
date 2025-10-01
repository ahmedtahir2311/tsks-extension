const extensionId = chrome.runtime.id;
const cameraIframeSrc = `chrome-extension://${extensionId}/bubble.html`;

const index = () => {
  return (
    <>
      <iframe
        src={cameraIframeSrc}
        width="180"
        height="180"
        style={{
          border: "none",
          borderRadius: "50%",
          pointerEvents: "none",
          cursor: "pointer",
          transform: "scaleX(-1)",
        }}
        title="MyIframe"
        allow="camera; microphone; display-capture"
      />
    </>
  );
};

export default index;
