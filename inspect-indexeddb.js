// Helper script to inspect Chrome extension storage contents
// Run this in the browser console to see what's stored in Chrome storage

async function inspectChromeStorage() {
  try {
    const allData = await chrome.storage.local.get();
    const chunks = [];
    
    // Filter and format chunk data
    for (const [key, value] of Object.entries(allData)) {
      if (key.startsWith('chunk_') && value.recordingId) {
        chunks.push({
          key: key,
          recordingId: value.recordingId,
          chunkIndex: value.chunkIndex,
          size: value.size,
          sizeMB: (value.size / (1024 * 1024)).toFixed(2),
          timestamp: new Date(value.timestamp).toLocaleString()
        });
      }
    }
    
    // Sort by recording ID and chunk index
    chunks.sort((a, b) => {
      if (a.recordingId !== b.recordingId) {
        return a.recordingId.localeCompare(b.recordingId);
      }
      return a.chunkIndex - b.chunkIndex;
    });
    
    console.table(chunks);
    console.log(`📈 Total chunks: ${chunks.length}`);
    console.log(`💾 Total size: ${(chunks.reduce((sum, chunk) => sum + chunk.size, 0) / (1024 * 1024)).toFixed(2)} MB`);
    
    // Group by recording ID
    const recordings = {};
    chunks.forEach(chunk => {
      if (!recordings[chunk.recordingId]) {
        recordings[chunk.recordingId] = [];
      }
      recordings[chunk.recordingId].push(chunk);
    });
    
    console.log("🎬 Recordings summary:");
    Object.keys(recordings).forEach(id => {
      const recordingChunks = recordings[id];
      const totalSize = (recordingChunks.reduce((sum, chunk) => sum + chunk.size, 0) / (1024 * 1024)).toFixed(2);
      console.log(`  ${id}: ${recordingChunks.length} chunks, ${totalSize}MB`);
    });
    
    return chunks;
  } catch (error) {
    console.error("❌ Error inspecting storage:", error);
    throw error;
  }
}

// Usage: inspectChromeStorage()
console.log('Run inspectChromeStorage() to see Chrome storage contents');
