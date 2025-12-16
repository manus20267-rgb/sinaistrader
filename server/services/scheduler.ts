import * as cron from "node-cron";
import { checkAndUpdateSignalResults } from "./signals";

let scheduledTasks: cron.ScheduledTask[] = [];

/**
 * Initialize scheduled tasks
 */
export function initializeScheduler() {
  console.log("[Scheduler] Initializing scheduled tasks...");

  // Check signal results every 5 minutes
  const checkResultsTask = cron.schedule("*/5 * * * *", async () => {
    try {
      console.log("[Scheduler] Checking signal results...");
      const updated = await checkAndUpdateSignalResults();
      if (updated > 0) {
        console.log(`[Scheduler] Updated ${updated} signal results`);
      }
    } catch (error) {
      console.error("[Scheduler] Error checking results:", error);
    }
  });

  scheduledTasks.push(checkResultsTask);

  // Generate new signals every 15 minutes (can be adjusted based on config)
  const generateSignalsTask = cron.schedule("*/15 * * * *", async () => {
    try {
      console.log("[Scheduler] Generating new signals...");
      // This will be called from the signal generator service
    } catch (error) {
      console.error("[Scheduler] Error generating signals:", error);
    }
  });

  scheduledTasks.push(generateSignalsTask);

  console.log("[Scheduler] Scheduled tasks initialized successfully");
}

/**
 * Stop all scheduled tasks
 */
export function stopScheduler() {
  console.log("[Scheduler] Stopping scheduled tasks...");
  scheduledTasks.forEach((task) => task.stop());
  scheduledTasks = [];
  console.log("[Scheduler] All scheduled tasks stopped");
}

/**
 * Get scheduler status
 */
export function getSchedulerStatus() {
  return {
    running: scheduledTasks.length > 0,
    taskCount: scheduledTasks.length,
  };
}
