/**
 * Memory monitoring utility for instant replay
 * Helps track and log memory usage to identify potential issues
 */

import store from "../../../store/store";

/**
 * Gets current memory statistics for all instant replay events
 */
export const getMemoryStats = () => {
  try {
    const state = store.getState();
    const instantReplays = state.instantReplays || {};
    
    let totalEvents = 0;
    let totalTabs = 0;
    const tabStats: { tabId: string; eventCount: number }[] = [];
    
    Object.keys(instantReplays).forEach((tabId) => {
      const events = instantReplays[tabId] || [];
      totalEvents += events.length;
      totalTabs += 1;
      
      tabStats.push({
        tabId,
        eventCount: events.length,
      });
    });
    
    // Rough estimation of memory usage
    // Each event is roughly 0.5-2KB depending on complexity
    // Using conservative estimate of 1KB per event
    const estimatedMemoryMB = (totalEvents * 1) / 1024;
    
    return {
      totalTabs,
      totalEvents,
      estimatedMemoryMB: estimatedMemoryMB.toFixed(2),
      tabStats: tabStats.sort((a, b) => b.eventCount - a.eventCount),
    };
  } catch (error) {
    console.error("[InstantReplay Monitor] Error getting memory stats:", error);
    return null;
  }
};

/**
 * Logs current memory statistics to console
 */
export const logMemoryStats = () => {
  const stats = getMemoryStats();
  
  if (!stats) return;
  
  console.group("[InstantReplay Memory Monitor]");
  console.log(`Total Tabs with Instant Replay: ${stats.totalTabs}`);
  console.log(`Total Events Stored: ${stats.totalEvents.toLocaleString()}`);
  console.log(`Estimated Memory Usage: ~${stats.estimatedMemoryMB} MB`);
  
  if (stats.tabStats.length > 0) {
    console.log("\nPer-Tab Breakdown:");
    stats.tabStats.forEach(({ tabId, eventCount }) => {
      const memMB = ((eventCount * 1) / 1024).toFixed(2);
      console.log(`  Tab ${tabId}: ${eventCount.toLocaleString()} events (~${memMB} MB)`);
    });
  }
  
  // Warnings
  if (stats.totalEvents > 50000) {
    console.warn("⚠️  High event count detected! Consider reducing replay duration.");
  }
  
  if (stats.tabStats.some(tab => tab.eventCount > 20000)) {
    console.warn("⚠️  Some tabs have very high event counts. This may indicate a busy page or memory leak.");
  }
  
  console.groupEnd();
};

/**
 * Start periodic memory monitoring (useful for debugging)
 * @param intervalMinutes How often to log stats (default: 5 minutes)
 */
export const startMemoryMonitoring = (intervalMinutes: number = 5) => {
  console.log(`[InstantReplay Monitor] Starting memory monitoring (every ${intervalMinutes} min)`);
  
  // Log immediately
  logMemoryStats();
  
  // Then log periodically
  return setInterval(() => {
    logMemoryStats();
  }, intervalMinutes * 60 * 1000);
};

export default {
  getMemoryStats,
  logMemoryStats,
  startMemoryMonitoring,
};

