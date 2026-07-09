/**
 * Generic key/value store used to chain data between API calls
 * (e.g. store an id from an SYSTEM_A response and validate it against SYSTEM_B).
 * Backed by a Map; values can be primitives, objects, arrays or tables.
 */
export class DataStore {
  private store = new Map<string, unknown>();

  set(key: string, value: unknown): void {
    this.store.set(key, value);
  }

  get<T = unknown>(key: string): T {
    if (!this.store.has(key)) {
      throw new Error(
        `DataStore: no value stored under "${key}". Stored keys: [${[...this.store.keys()].join(', ')}]`
      );
    }
    return this.store.get(key) as T;
  }

  has(key: string): boolean {
    return this.store.has(key);
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  keys(): string[] {
    return [...this.store.keys()];
  }

  /**
   * Replaces every {{key}} placeholder in a string with the stored value.
   * Also replaces ${ENV_VAR} with process.env values.
   * Works on paths, headers, bodies, GraphQL queries and SOAP envelopes.
   */
  interpolate(input: string): string {
    let out = input.replace(/\{\{\s*([\w.\-]+)\s*\}\}/g, (_m, key: string) => {
      const value = this.get(key);
      return typeof value === 'object' ? JSON.stringify(value) : String(value);
    });
    out = out.replace(/\$\{(\w+)\}/g, (_m, envVar: string) => process.env[envVar] ?? '');
    return out;
  }
}
