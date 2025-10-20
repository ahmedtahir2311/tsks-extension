// Storage service for handling chunked video data
// This service handles storage operations that can't be done from offscreen documents

// Initialize storage with unlimited access
async function initializeStorage() {
  try {
    // Set storage access level to prevent content script access for security
    await chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
    console.log('✅ Storage initialized with unlimited access and trusted contexts only');
  } catch (error) {
    console.warn('⚠️ Could not set storage access level:', error);
  }
}

// Initialize storage on service load
initializeStorage();

// Check storage usage (now unlimited, but still useful for monitoring)
async function checkStorageUsage() {
  try {
    const usage = await chrome.storage.local.getBytesInUse();
    const usageMB = (usage / 1024 / 1024).toFixed(2);
    
    console.log(`📊 Storage usage: ${usageMB}MB (unlimited storage enabled)`);
    
    return { usage, usageMB, unlimited: true };
  } catch (error) {
    console.error('Error checking storage usage:', error);
    return { usage: 0, usageMB: '0', unlimited: true };
  }
}

// Clean up old recordings to free up space
async function cleanupOldRecordings() {
  try {
    const allData = await chrome.storage.local.get();
    const recordings = {};
    
    // Group chunks by recording ID
    for (const [key, value] of Object.entries(allData)) {
      if (key.startsWith('chunk_') && value.recordingId) {
        if (!recordings[value.recordingId]) {
          recordings[value.recordingId] = [];
        }
        recordings[value.recordingId].push({ key, timestamp: value.timestamp });
      }
    }
    
    // Sort recordings by timestamp (oldest first)
    const sortedRecordings = Object.entries(recordings)
      .map(([id, chunks]) => ({
        id,
        chunks: chunks as Array<{key: string, timestamp: number}>,
        oldestTimestamp: Math.min(...(chunks as Array<{key: string, timestamp: number}>).map(c => c.timestamp))
      }))
      .sort((a, b) => a.oldestTimestamp - b.oldestTimestamp);
    
    // Remove oldest recordings until we have space
    let removedCount = 0;
    for (const recording of sortedRecordings) {
      if (recording.chunks.length > 0) {
        const keysToRemove = recording.chunks.map(c => c.key);
        await chrome.storage.local.remove(keysToRemove);
        removedCount += keysToRemove.length;
        console.log(`🗑️ Removed old recording: ${recording.id} (${keysToRemove.length} chunks)`);
        
        // Check if we have enough space now
        const newUsage = await chrome.storage.local.getBytesInUse();
        const newUsagePercent = (newUsage / chrome.storage.local.QUOTA_BYTES) * 100;
        if (newUsagePercent < 70) {
          break; // Stop cleaning if we have enough space
        }
      }
    }
    
    console.log(`🧹 Cleanup complete: removed ${removedCount} chunks`);
    return { removedCount };
  } catch (error) {
    console.error('Error cleaning up old recordings:', error);
    return { removedCount: 0 };
  }
}

export const saveChunk = async (request, sender) => {
  try {
    const { key, data } = request;
    
    // Check storage usage (for monitoring, not limiting)
    const usageInfo = await checkStorageUsage();
    
    // Store chunk in Chrome storage (unlimited storage)
    await chrome.storage.local.set({ [key]: data });
    
    // Verify storage
    const stored = await chrome.storage.local.get([key]);
    if (stored[key]) {
      console.log(`✅ Chunk stored successfully: ${key} (${usageInfo.usageMB}MB used)`);
      return { success: true, key, usageInfo };
    } else {
      throw new Error('Chunk was not stored properly');
    }
  } catch (error) {
    console.error('Error saving chunk:', error);
    return { success: false, error: error.message };
  }
};

export const getChunks = async (request, sender) => {
  try {
    const { recordingId } = request;
    
    // Get all storage data
    const allData = await chrome.storage.local.get();
    const chunks = [];
    
    // Filter chunks for this recording
    for (const [key, value] of Object.entries(allData)) {
      if (key.startsWith(`chunk_${recordingId}_`) && value.recordingId === recordingId) {
        chunks.push({
          index: value.chunkIndex,
          data: value.data,
          size: value.size
        });
      }
    }
    
    console.log(`📦 Found ${chunks.length} chunks for recording: ${recordingId}`);
    return { success: true, chunks };
  } catch (error) {
    console.error('Error getting chunks:', error);
    return { success: false, error: error.message };
  }
};

export const clearChunks = async (request, sender) => {
  try {
    const { recordingId } = request;
    
    // Get all storage keys
    const allData = await chrome.storage.local.get();
    const keysToRemove = [];
    
    // Find all chunk keys for this recording
    for (const key of Object.keys(allData)) {
      if (key.startsWith(`chunk_${recordingId}_`)) {
        keysToRemove.push(key);
      }
    }
    
    if (keysToRemove.length > 0) {
      await chrome.storage.local.remove(keysToRemove);
      console.log(`🗑️ Removed ${keysToRemove.length} chunks for recording: ${recordingId}`);
    }
    
    return { success: true, removedCount: keysToRemove.length };
  } catch (error) {
    console.error('Error clearing chunks:', error);
    return { success: false, error: error.message };
  }
};

export const inspectStorage = async (request, sender) => {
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
    
    console.log(`📊 Storage inspection: ${chunks.length} chunks found`);
    return { success: true, chunks };
  } catch (error) {
    console.error('Error inspecting storage:', error);
    return { success: false, error: error.message };
  }
};

export const testStorage = async (request, sender) => {
  try {
    const { key, data } = request;
    
    // Test write/read
    await chrome.storage.local.set({ [key]: data });
    const retrieved = await chrome.storage.local.get([key]);
    
    if (retrieved[key] && retrieved[key].test === true) {
      // Clean up test data
      await chrome.storage.local.remove([key]);
      console.log('✅ Storage test passed');
      return { success: true };
    } else {
      throw new Error('Storage test failed - data not retrieved correctly');
    }
  } catch (error) {
    console.error('Storage test failed:', error);
    return { success: false, error: error.message };
  }
};

export const getStorageQuota = async (request, sender) => {
  try {
    const usage = await chrome.storage.local.getBytesInUse();
    const usageMB = (usage / 1024 / 1024).toFixed(2);
    
    return {
      success: true,
      usage,
      usageMB,
      unlimited: true,
      quota: 'unlimited',
      quotaMB: 'unlimited',
      usagePercent: 0, // No percentage since it's unlimited
      message: `Storage usage: ${usageMB}MB (unlimited storage enabled)`
    };
  } catch (error) {
    console.error('Error getting storage quota:', error);
    return { success: false, error: error.message };
  }
};

export const cleanupStorage = async (request, sender) => {
  try {
    console.log('🧹 Manual storage cleanup requested');
    const result = await cleanupOldRecordings();
    return {
      success: true,
      removedCount: result.removedCount,
      message: `Cleaned up ${result.removedCount} chunks`
    };
  } catch (error) {
    console.error('Error cleaning up storage:', error);
    return { success: false, error: error.message };
  }
};
