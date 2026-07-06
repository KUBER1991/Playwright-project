import * as fs from 'fs';
import * as path from 'path';
import * as XLSX from 'xlsx';

/**
 * Loads parameterized test data from JSON and Excel files under
 * test-data/data/ and returns flat key/value records that are pushed
 * into the DataStore, so every Gherkin step can reference them
 * as {{key}} (paths, headers, bodies, queries, envelopes, expected values).
 *
 * Excel convention:
 *  - First row = column headers (these become the {{keys}})
 *  - A "testCaseId" column identifies each row (e.g. TC_001)
 * JSON convention:
 *  - Either a flat object, or an object of records keyed by test case id,
 *    or an array of records each containing a "testCaseId" field.
 */
export class TestDataLoader {
  private static resolveFile(file: string): string {
    return path.isAbsolute(file) ? file : path.resolve(process.cwd(), 'test-data', 'data', file);
  }

  /** Loads a whole JSON file, or one record from it when recordKey is given. */
  static fromJson(file: string, recordKey?: string): Record<string, unknown> {
    const filePath = this.resolveFile(file);
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

    if (!recordKey) {
      if (Array.isArray(parsed)) {
        throw new Error(`${file} is an array — specify a testCaseId to pick a record.`);
      }
      return parsed;
    }

    if (Array.isArray(parsed)) {
      const record = parsed.find(r => r?.testCaseId === recordKey);
      if (!record) throw new Error(`No record with testCaseId "${recordKey}" in ${file}`);
      return record;
    }
    if (parsed[recordKey] === undefined) {
      throw new Error(`No key "${recordKey}" in ${file}. Available: ${Object.keys(parsed).join(', ')}`);
    }
    const record = parsed[recordKey];
    return typeof record === 'object' && record !== null ? record : { [recordKey]: record };
  }

  /** Loads one row (by testCaseId) from an Excel sheet as a flat record. */
  static fromExcel(file: string, testCaseId: string, sheetName?: string): Record<string, unknown> {
    const filePath = this.resolveFile(file);
    const workbook = XLSX.readFile(filePath);
    const sheet = sheetName ?? workbook.SheetNames[0];
    const ws = workbook.Sheets[sheet];
    if (!ws) {
      throw new Error(`Sheet "${sheet}" not found in ${file}. Sheets: ${workbook.SheetNames.join(', ')}`);
    }
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
    const row = rows.find(r => String(r.testCaseId).trim() === testCaseId);
    if (!row) {
      const ids = rows.map(r => r.testCaseId).filter(Boolean).join(', ');
      throw new Error(`No row with testCaseId "${testCaseId}" in ${file} sheet "${sheet}". Available: ${ids}`);
    }
    return row;
  }

  /** Loads ALL rows of an Excel sheet (for iteration/reporting helpers). */
  static allExcelRows(file: string, sheetName?: string): Record<string, unknown>[] {
    const filePath = this.resolveFile(file);
    const workbook = XLSX.readFile(filePath);
    const sheet = sheetName ?? workbook.SheetNames[0];
    const ws = workbook.Sheets[sheet];
    if (!ws) throw new Error(`Sheet "${sheet}" not found in ${file}`);
    return XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
  }
}
