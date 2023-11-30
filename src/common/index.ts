// ALl scripts or functions to be used for both extension and injected scripts etc
//all the functions that send Data from ExtensionUI to MainWindowTab would be written here

const showModal = () => {
  // Get the active tab to send the message to the content script (injected UI)
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    const activeTab = tabs[0];
    // Send a message to the content script (injected UI)
    chrome.tabs.sendMessage(
      activeTab.id,
      { action: "SHOW_MODAL" },
      function (response) {
        console.log(response);
      }
    );
  });
};

export { showModal };
