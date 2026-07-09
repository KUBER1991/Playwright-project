import { After, Before, Status } from '@cucumber/cucumber';
import { ApiWorld } from './world';

Before(async function (this: ApiWorld) {
  this.dataStore.clear();
});

After(async function (this: ApiWorld, { result, pickle }) {
  if (result?.status === Status.FAILED) {
    // Attach the last API response to the report for easy debugging
    if (this.response) {
      const summary = {
        scenario: pickle.name,
        status: this.response.status,
        durationMs: this.response.durationMs,
        body: this.response.raw?.slice(0, 4000)
      };
      await this.attach(JSON.stringify(summary, null, 2), 'application/json');
    }
    // Attach a screenshot when a browser is open
    if (this.currentBrowser) {
      try {
        const png = await this.page().screenshot({ fullPage: true });
        await this.attach(png, 'image/png');
      } catch { /* browser may already be unusable */ }
    }
  }
  await this.disposeClients();
  await this.disposeBrowsers();
});
