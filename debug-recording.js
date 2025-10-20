// Debug script for recording issues
// Run this in the browser console to test recording functionality

console.log('🔧 Crosscheck Recording Debug Tool');

// Test storage functionality
async function testStorage() {
  console.log('🧪 Testing Chrome storage...');
  try {
    const response = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "test-storage"
    });
    console.log('Storage test result:', response);
  } catch (error) {
    console.error('Storage test failed:', error);
  }
}

// Inspect current storage contents
async function inspectStorage() {
  console.log('📊 Inspecting storage...');
  try {
    const response = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "inspect-storage"
    });
    console.log('Storage contents:', response);
  } catch (error) {
    console.error('Storage inspection failed:', error);
  }
}

// Test manual chunk saving
async function testChunkSaving() {
  console.log('🧪 Testing chunk saving...');
  try {
    // Create a test blob
    const testBlob = new Blob(['test data'], { type: 'text/plain' });
    const testRecordingId = 'test_recording_' + Date.now();
    
    // Send test message to offscreen
    const response = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "test-chunk-save",
      data: { blob: testBlob, recordingId: testRecordingId, chunkIndex: 0 }
    });
    console.log('Chunk save test result:', response);
  } catch (error) {
    console.error('Chunk save test failed:', error);
  }
}

// Check extension permissions
function checkPermissions() {
  console.log('🔐 Checking extension permissions...');
  console.log('Chrome storage available:', !!chrome.storage);
  console.log('Chrome storage.local available:', !!chrome.storage?.local);
  console.log('Chrome runtime available:', !!chrome.runtime);
  console.log('Chrome runtime.sendMessage available:', !!chrome.runtime?.sendMessage);
}

// Check storage quota
async function checkStorageQuota() {
  console.log('📊 Checking storage usage...');
  try {
    const response = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "get-storage-quota"
    });
    console.log('Storage info:', response);
    if (response.success) {
      console.log(`💾 ${response.message}`);
      if (response.unlimited) {
        console.log('✅ Unlimited storage enabled - no quota limits!');
      }
    }
  } catch (error) {
    console.error('Storage quota check failed:', error);
  }
}

// Clean up storage manually
async function cleanupStorage() {
  console.log('🧹 Cleaning up storage...');
  try {
    const response = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "cleanup-storage"
    });
    console.log('Cleanup result:', response);
    if (response.success) {
      console.log(`✅ ${response.message}`);
    }
  } catch (error) {
    console.error('Storage cleanup failed:', error);
  }
}

// Monitor storage changes
function monitorStorage() {
  console.log('👀 Monitoring storage changes...');
  chrome.storage.onChanged.addListener((changes, namespace) => {
    console.log('Storage changed:', { changes, namespace });
  });
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Running all debug tests...');
  checkPermissions();
  await testStorage();
  await checkStorageQuota();
  await inspectStorage();
  monitorStorage();
  console.log('✅ All tests completed');
}

// Export functions for manual testing
window.debugRecording = {
  testStorage,
  inspectStorage,
  testChunkSaving,
  checkPermissions,
  checkStorageQuota,
  cleanupStorage,
  monitorStorage,
  runAllTests
};

console.log('Available functions:');
console.log('- debugRecording.runAllTests() - Run all tests');
console.log('- debugRecording.testStorage() - Test storage functionality');
console.log('- debugRecording.inspectStorage() - Inspect storage contents');
console.log('- debugRecording.checkPermissions() - Check extension permissions');
console.log('- debugRecording.checkStorageQuota() - Check storage usage (unlimited)');
console.log('- debugRecording.cleanupStorage() - Clean up old recordings');
console.log('- debugRecording.monitorStorage() - Monitor storage changes');
