/**
 * Periodic cleanup service for instant replay events
 * This prevents memory bloat on idle tabs that have instant replay enabled
 */

import store from "../../../store/store";
import { filterOldEvents } from "../../helpers/instant-reply";
import localStorage from "../../../utils/localstorage";

// Cleanup interval: every 30 seconds
const CLEANUP_INTERVAL_MS = 30 * 1000;

let cleanupInterval: NodeJS.Timeout | null = null;

/**
 * Performs cleanup of old instant replay events across all tabs
 */
const performCleanup = async () => {
  try {
    const state = store.getState();
    const instantReplays = state.instantReplays || {};
    
    // Get settings to know the replay duration
    const settings: any = await localStorage.get("settings");
    const replayDuration = settings?.replayDuration || 5;

    // Track if we cleaned anything
    let totalEventsBefore = 0;
    let totalEventsAfter = 0;

    // Clean up each tab's events
    Object.keys(instantReplays).forEach((tabId) => {
      const events = instantReplays[tabId] || [];
      totalEventsBefore += events.length;

      // Filter old events
      const cleanedEvents = filterOldEvents(events, replayDuration);
      totalEventsAfter += cleanedEvents.length;

      // Update the store if events were removed
      if (cleanedEvents.length !== events.length) {
        store.dispatch({
          type: "CLEANUP_INSTANT_REPLAY_EVENTS",
          payload: {
            tabId: parseInt(tabId),
            events: cleanedEvents,
          },
        });
      }
    });

    const removedEvents = totalEventsBefore - totalEventsAfter;
    if (removedEvents > 0) {
      console.log(
        `[InstantReplay Cleanup] Removed ${removedEvents} old events. ` +
        `Before: ${totalEventsBefore}, After: ${totalEventsAfter}`
      );
    }
  } catch (error) {
    console.error("[InstantReplay Cleanup] Error during cleanup:", error);
  }
};

/**
 * Starts the periodic cleanup service
 */
export const startPeriodicCleanup = () => {
  if (cleanupInterval) {
    console.warn("[InstantReplay Cleanup] Already running");
    return;
  }

  console.log(`[InstantReplay Cleanup] Starting periodic cleanup every ${CLEANUP_INTERVAL_MS / 1000}s`);
  
  // Run cleanup immediately on start
  performCleanup();
  
  // Then run periodically
  cleanupInterval = setInterval(performCleanup, CLEANUP_INTERVAL_MS);
};

/**
 * Stops the periodic cleanup service
 */
export const stopPeriodicCleanup = () => {
  if (cleanupInterval) {
    clearInterval(cleanupInterval);
    cleanupInterval = null;
    console.log("[InstantReplay Cleanup] Stopped periodic cleanup");
  }
};

/**
 * Manually trigger a cleanup (useful for testing or on-demand cleanup)
 */
export const triggerManualCleanup = async () => {
  console.log("[InstantReplay Cleanup] Manual cleanup triggered");
  await performCleanup();
};

export default {
  startPeriodicCleanup,
  stopPeriodicCleanup,
  triggerManualCleanup,
};

