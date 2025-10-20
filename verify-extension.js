// Quick Extension Verification Script
// Run this in the browser console to quickly verify the extension is working

console.log('🔍 Quick Extension Verification...');

async function quickVerify() {
  const results = {
    chromeRuntime: !!chrome.runtime,
    chromeStorage: !!chrome.storage,
    extensionId: chrome.runtime?.id,
    manifest: null,
    permissions: null,
    storageQuota: null,
    backgroundScript: null
  };

  console.log('✅ Chrome Runtime:', results.chromeRuntime);
  console.log('✅ Chrome Storage:', results.chromeStorage);
  console.log('✅ Extension ID:', results.extensionId);

  // Test storage quota
  try {
    const quotaResponse = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "get-storage-quota"
    });
    results.storageQuota = quotaResponse;
    console.log('✅ Storage Quota:', quotaResponse);
  } catch (error) {
    console.error('❌ Storage Quota Error:', error);
  }

  // Test background script communication
  try {
    const backgroundResponse = await chrome.runtime.sendMessage({
      action: "getInitialExtensionState"
    });
    results.backgroundScript = backgroundResponse;
    console.log('✅ Background Script:', backgroundResponse);
  } catch (error) {
    console.error('❌ Background Script Error:', error);
  }

  // Test offscreen document
  try {
    const offscreenResponse = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "test-storage"
    });
    console.log('✅ Offscreen Document:', offscreenResponse);
  } catch (error) {
    console.error('❌ Offscreen Document Error:', error);
  }

  return results;
}

// Run verification
quickVerify().then(results => {
  console.log('\n📊 Verification Results:', results);
  
  if (results.chromeRuntime && results.chromeStorage && results.extensionId) {
    console.log('🎉 Extension is properly loaded and ready!');
    console.log('\n📝 Next steps:');
    console.log('1. Try starting a recording');
    console.log('2. Check console logs for detailed flow');
    console.log('3. Run testRecording.runComprehensiveTest() for full test');
  } else {
    console.log('❌ Extension has issues - check the errors above');
  }
});

// Export for manual use
window.quickVerify = quickVerify;
