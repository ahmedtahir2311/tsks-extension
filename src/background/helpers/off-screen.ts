const ensureOffscreenDocument = async (
  callback,
  args = { reasons: [], justification: "" }
) => {
  try {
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
  } catch (error) {
    console.error("ERROR Creating offscreen document:", error);
  }
};

const closeOffscreenDocument = async () => {
  // Check if the off-screen document exists
  try {
    //@ts-ignore
    const existingContexts = await chrome.runtime.getContexts({});
    const offscreenDocument = existingContexts.find(
      (c) => c.contextType === "OFFSCREEN_DOCUMENT"
    );

    if (offscreenDocument) {
      // Close the off-screen document
      chrome.offscreen.closeDocument();
    }
  } catch (error) {
    console.error("Failed to close offscreen document:", error);
  }
};

export { ensureOffscreenDocument, closeOffscreenDocument };
