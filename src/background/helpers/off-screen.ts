const ensureOffscreenDocument = async (
  callback,
  args = { reasons: [], justification: "" }
) => {
  //@ts-ignore
  const existingContexts = await chrome.runtime.getContexts({});
  const offscreenDocument = existingContexts.find(
    (c) => c.contextType === "OFFSCREEN_DOCUMENT"
  );

  if (offscreenDocument) {
    callback();
  } else {
    chrome.offscreen
      .createDocument({
        url: "offscreen.html",
        //@ts-ignore
        reasons: args.reasons,
        justification: args.justification,
      })
      .then(callback)
      .catch((error) => {
        console.error("Failed to create offscreen document:", error);
      });
  }
};

const closeOffscreenDocument = async () => {
  // Check if the off-screen document exists
  //@ts-ignore
  const existingContexts = await chrome.runtime.getContexts({});
  const offscreenDocument = existingContexts.find(
    (c) => c.contextType === "OFFSCREEN_DOCUMENT"
  );

  if (offscreenDocument) {
    // Close the off-screen document
    chrome.offscreen.closeDocument();
  }
};

export { ensureOffscreenDocument, closeOffscreenDocument };
