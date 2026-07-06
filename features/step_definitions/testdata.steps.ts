/**
 * GENERIC DATA-PARAMETERIZATION STEPS.
 * Test data lives in Excel/JSON files under test-data/data/.
 * Loaded values land in the DataStore, so any step can consume them
 * via {{columnOrKeyName}} — no hard-coded values in feature files.
 */
import { Given } from '@cucumber/cucumber';
import { ApiWorld } from '../support/world';
import { TestDataLoader } from '../../src/core/TestDataLoader';

function pushRecord(world: ApiWorld, record: Record<string, unknown>): void {
  for (const [key, value] of Object.entries(record)) {
    world.dataStore.set(key, value);
  }
}

// ---------- JSON ----------
Given('I load test data from JSON file {string}', function (this: ApiWorld, file: string) {
  pushRecord(this, TestDataLoader.fromJson(file));
});

Given(
  'I load test data {string} from JSON file {string}',
  function (this: ApiWorld, recordKey: string, file: string) {
    pushRecord(this, TestDataLoader.fromJson(file, recordKey));
  }
);

// ---------- Excel ----------
Given(
  'I load test data row {string} from Excel file {string}',
  function (this: ApiWorld, testCaseId: string, file: string) {
    pushRecord(this, TestDataLoader.fromExcel(file, testCaseId));
  }
);

Given(
  'I load test data row {string} from Excel file {string} sheet {string}',
  function (this: ApiWorld, testCaseId: string, file: string, sheet: string) {
    pushRecord(this, TestDataLoader.fromExcel(file, testCaseId, sheet));
  }
);
