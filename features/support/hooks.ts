import { After, Before, Status } from '@cucumber/cucumber';
import { ApiWorld } from './world';

Before(async function (this: ApiWorld) {
  this.dataStore.clear();
});

After(async function (this: ApiWorld, { result, pickle }) {
  // Attach the last response to the report on failure for easy debugging
  if (result?.status === Status.FAILED && this.response) {
    const summary = {
      scenario: pickle.name,
      status: this.response.status,
      durationMs: this.response.durationMs,
      body: this.response.raw?.slice(0, 4000)
    };
    await this.attach(JSON.stringify(summary, null, 2), 'application/json');
  }
  await this.disposeClients();
});
