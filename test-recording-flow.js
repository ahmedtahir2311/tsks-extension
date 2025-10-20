// Comprehensive Recording Flow Test
// Run this in the browser console to test the entire recording flow

console.log('🧪 Starting Comprehensive Recording Flow Test...');

// Test 1: Check Extension State
async function testExtensionState() {
  console.log('\n📊 Test 1: Checking Extension State');
  try {
    const response = await chrome.runtime.sendMessage({
      action: "getInitialExtensionState"
    });
    console.log('✅ Extension state:', response);
    return response;
  } catch (error) {
    console.error('❌ Extension state test failed:', error);
    return null;
  }
}

// Test 2: Check Storage Quota
async function testStorageQuota() {
  console.log('\n💾 Test 2: Checking Storage Quota');
  try {
    const response = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "get-storage-quota"
    });
    console.log('✅ Storage quota:', response);
    return response;
  } catch (error) {
    console.error('❌ Storage quota test failed:', error);
    return null;
  }
}

// Test 3: Check Storage Contents
async function testStorageContents() {
  console.log('\n📦 Test 3: Checking Storage Contents');
  try {
    const response = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "inspect-storage"
    });
    console.log('✅ Storage contents:', response);
    return response;
  } catch (error) {
    console.error('❌ Storage contents test failed:', error);
    return null;
  }
}

// Test 4: Simulate Recording Start
async function testRecordingStart() {
  console.log('\n🎬 Test 4: Simulating Recording Start');
  try {
    const response = await chrome.runtime.sendMessage({
      action: "startScreenRecording",
      data: { enableAudio: true }
    });
    console.log('✅ Recording start response:', response);
    return response;
  } catch (error) {
    console.error('❌ Recording start test failed:', error);
    return null;
  }
}

// Test 5: Check if Toolbar Appears
function testToolbarVisibility() {
  console.log('\n🎛️ Test 5: Checking Toolbar Visibility');
  const toolbar = document.querySelector('.crosscheck-floating-toolbar');
  const recordingUI = document.querySelector('[data-testid="recording-started"]');
  
  console.log('Toolbar element:', toolbar);
  console.log('Recording UI element:', recordingUI);
  
  if (toolbar || recordingUI) {
    console.log('✅ Toolbar/Recording UI is visible');
    return true;
  } else {
    console.log('❌ Toolbar/Recording UI not found');
    return false;
  }
}

// Test 6: Check Store State
async function testStoreState() {
  console.log('\n🏪 Test 6: Checking Store State');
  try {
    const response = await chrome.runtime.sendMessage({
      action: "getStore",
      data: { get: "extensionState" }
    });
    console.log('✅ Extension state from store:', response);
    
    const capturedResponse = await chrome.runtime.sendMessage({
      action: "getStore",
      data: { get: "captured" }
    });
    console.log('✅ Captured data from store:', capturedResponse);
    
    return { extensionState: response, captured: capturedResponse };
  } catch (error) {
    console.error('❌ Store state test failed:', error);
    return null;
  }
}

// Test 7: Monitor Console Logs
function startLogMonitoring() {
  console.log('\n👀 Test 7: Starting Log Monitoring');
  console.log('📝 Monitoring console for recording-related logs...');
  
  // Override console.log to catch specific patterns
  const originalLog = console.log;
  const recordingLogs = [];
  
  console.log = function(...args) {
    const message = args.join(' ');
    if (message.includes('recording') || message.includes('chunk') || message.includes('modal') || message.includes('background')) {
      recordingLogs.push({ timestamp: new Date().toISOString(), message });
    }
    originalLog.apply(console, args);
  };
  
  // Return function to stop monitoring
  return () => {
    console.log = originalLog;
    console.log('📊 Captured recording logs:', recordingLogs);
    return recordingLogs;
  };
}

// Test 8: Simulate Recording Stop
async function testRecordingStop() {
  console.log('\n🛑 Test 8: Simulating Recording Stop');
  try {
    const response = await chrome.runtime.sendMessage({
      action: "stopScreenRecording"
    });
    console.log('✅ Recording stop response:', response);
    return response;
  } catch (error) {
    console.error('❌ Recording stop test failed:', error);
    return null;
  }
}

// Test 9: Check Modal Appearance
function testModalAppearance() {
  console.log('\n🎭 Test 9: Checking Modal Appearance');
  const modal = document.querySelector('.crosscheck-modal');
  const videoElement = document.querySelector('video');
  const capturedModal = document.querySelector('[data-testid="captured-modal"]');
  
  console.log('Modal element:', modal);
  console.log('Video element:', videoElement);
  console.log('Captured modal element:', capturedModal);
  
  if (modal || capturedModal) {
    console.log('✅ Modal is visible');
    return true;
  } else {
    console.log('❌ Modal not found');
    return false;
  }
}

// Main Test Runner
async function runComprehensiveTest() {
  console.log('🚀 Starting Comprehensive Recording Flow Test...\n');
  
  const results = {
    extensionState: null,
    storageQuota: null,
    storageContents: null,
    recordingStart: null,
    toolbarVisible: false,
    storeState: null,
    recordingStop: null,
    modalVisible: false
  };
  
  // Run all tests
  results.extensionState = await testExtensionState();
  results.storageQuota = await testStorageQuota();
  results.storageContents = await testStorageContents();
  results.storeState = await testStoreState();
  
  // Start log monitoring
  const stopLogMonitoring = startLogMonitoring();
  
  console.log('\n⏳ Waiting 2 seconds before starting recording...');
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  results.recordingStart = await testRecordingStart();
  
  console.log('\n⏳ Waiting 3 seconds for recording to start...');
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  results.toolbarVisible = testToolbarVisibility();
  
  console.log('\n⏳ Waiting 5 seconds of recording...');
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  results.recordingStop = await testRecordingStop();
  
  console.log('\n⏳ Waiting 3 seconds for modal to appear...');
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  results.modalVisible = testModalAppearance();
  
  // Stop log monitoring
  const logs = stopLogMonitoring();
  
  // Print results
  console.log('\n📊 Test Results Summary:');
  console.log('========================');
  console.log('Extension State:', results.extensionState ? '✅' : '❌');
  console.log('Storage Quota:', results.storageQuota?.success ? '✅' : '❌');
  console.log('Storage Contents:', results.storageContents?.success ? '✅' : '❌');
  console.log('Recording Start:', results.recordingStart ? '✅' : '❌');
  console.log('Toolbar Visible:', results.toolbarVisible ? '✅' : '❌');
  console.log('Store State:', results.storeState ? '✅' : '❌');
  console.log('Recording Stop:', results.recordingStop ? '✅' : '❌');
  console.log('Modal Visible:', results.modalVisible ? '✅' : '❌');
  
  console.log('\n📝 Captured Logs:');
  logs.forEach(log => {
    console.log(`[${log.timestamp}] ${log.message}`);
  });
  
  return results;
}

// Export functions for manual testing
window.testRecording = {
  runComprehensiveTest,
  testExtensionState,
  testStorageQuota,
  testStorageContents,
  testRecordingStart,
  testToolbarVisibility,
  testStoreState,
  testRecordingStop,
  testModalAppearance,
  startLogMonitoring
};

console.log('✅ Test functions loaded! Available commands:');
console.log('- testRecording.runComprehensiveTest() - Run full test suite');
console.log('- testRecording.testExtensionState() - Test extension state');
console.log('- testRecording.testStorageQuota() - Test storage quota');
console.log('- testRecording.testStorageContents() - Test storage contents');
console.log('- testRecording.testRecordingStart() - Test recording start');
console.log('- testRecording.testToolbarVisibility() - Test toolbar visibility');
console.log('- testRecording.testStoreState() - Test store state');
console.log('- testRecording.testRecordingStop() - Test recording stop');
console.log('- testRecording.testModalAppearance() - Test modal appearance');
console.log('- testRecording.startLogMonitoring() - Start log monitoring');
