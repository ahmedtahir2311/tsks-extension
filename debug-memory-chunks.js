// Debug Memory Chunks Script
// Run this in the browser console to inspect chunks in memory

console.log('🔍 Memory Chunks Debug Tool');

async function inspectMemoryChunks() {
  console.log('📊 Inspecting chunks in offscreen document memory...');
  
  try {
    const response = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "debug-chunks"
    });
    
    if (response.success) {
      const chunks = response.chunks;
      console.log('✅ Chunks found in memory:', chunks);
      
      console.log('\n📋 Summary:');
      console.log(`Total Chunks: ${chunks.totalChunks}`);
      console.log(`Total Size: ${chunks.totalSizeMB} MB`);
      console.log(`Recording ID: ${chunks.recordingId}`);
      console.log(`Current Chunk Index: ${chunks.chunkIndex}`);
      
      if (chunks.chunks.length > 0) {
        console.log('\n📦 Individual Chunks:');
        chunks.chunks.forEach((chunk, index) => {
          console.log(`Chunk ${index}: ${chunk.sizeMB} MB (${chunk.size} bytes) - ${chunk.type}`);
        });
      } else {
        console.log('❌ No chunks found in memory');
      }
      
      return chunks;
    } else {
      console.error('❌ Error getting chunks:', response.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Error inspecting memory chunks:', error);
    return null;
  }
}

async function inspectRecordingStatus() {
  console.log('🎬 Inspecting recording status...');
  
  try {
    const response = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "debug-recording"
    });
    
    if (response.success) {
      console.log('✅ Recording status:', response.data);
      return response.data;
    } else {
      console.error('❌ Error getting recording status:', response.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Error inspecting recording status:', error);
    return null;
  }
}

async function fullDebug() {
  console.log('🚀 Running full debug...\n');
  
  const recordingStatus = await inspectRecordingStatus();
  console.log('\n' + '='.repeat(50) + '\n');
  const chunksInfo = await inspectMemoryChunks();
  
  console.log('\n🎯 Debug Complete!');
  return { recordingStatus, chunksInfo };
}

// Export functions for manual use
window.debugMemory = {
  inspectMemoryChunks,
  inspectRecordingStatus,
  fullDebug
};

console.log('✅ Debug functions loaded! Available commands:');
console.log('- debugMemory.fullDebug() - Run complete debug');
console.log('- debugMemory.inspectMemoryChunks() - Check chunks in memory');
console.log('- debugMemory.inspectRecordingStatus() - Check recording status');
