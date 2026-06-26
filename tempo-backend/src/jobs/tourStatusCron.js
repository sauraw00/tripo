import cron from 'node-cron';
import { syncAllTourStatuses } from '../utils/tourStatus.js';

export function startTourStatusCron() {
  cron.schedule('0 */4 * * *', async () => {
    try {
      const result = await syncAllTourStatuses();
      console.log(`[Cron] Tour status sync: ${result.updated}/${result.checked} updated`);
    } catch (err) {
      console.error('[Cron] Tour status sync failed:', err.message);
    }
  });

  syncAllTourStatuses().catch((err) => {
    console.error('[Cron] Initial tour status sync failed:', err.message);
  });

  console.log('Tour status cron scheduled (every 4 hours)');
}
