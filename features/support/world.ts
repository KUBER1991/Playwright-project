import { setWorldConstructor, World, IWorldOptions, setDefaultTimeout } from '@cucumber/cucumber';
import { ApiResponse } from '../../src/clients/BaseApiClient';
import { RestClient } from '../../src/clients/RestClient';
import { GraphQLClient } from '../../src/clients/GraphQLClient';
import { SoapClient } from '../../src/clients/SoapClient';
import { DataStore } from '../../src/core/DataStore';
import { getSystemConfig, SystemConfig } from '../../src/config/systems';

setDefaultTimeout(Number(process.env.API_TIMEOUT_MS ?? 30000) + 10000);

type AnyClient = RestClient | GraphQLClient | SoapClient;

/**
 * Cucumber World shared across the steps of ONE scenario.
 * Holds the active system/client, pending request state, the last
 * response, and the DataStore used for hybrid (cross-system) chaining.
 */
export class ApiWorld extends World {
  currentSystem?: SystemConfig;
  private clients = new Map<string, AnyClient>();

  headers: Record<string, string> = {};
  queryParams: Record<string, string> = {};
  requestBody?: unknown;
  requestText?: string;

  response?: ApiResponse;
  dataStore = new DataStore();

  constructor(options: IWorldOptions) {
    super(options);
  }

  /** Selects (and lazily creates) the client for a named system from test-data/systems.json. */
  useSystem(name: string): void {
    const cfg = getSystemConfig(name);
    this.currentSystem = cfg;
    if (!this.clients.has(cfg.name)) {
      const client =
        cfg.type === 'graphql' ? new GraphQLClient(cfg) :
        cfg.type === 'soap'    ? new SoapClient(cfg) :
                                 new RestClient(cfg);
      this.clients.set(cfg.name, client);
    }
    // Fresh request state whenever the target system changes
    this.headers = {};
    this.queryParams = {};
    this.requestBody = undefined;
    this.requestText = undefined;
  }

  client(): AnyClient {
    if (!this.currentSystem) {
      throw new Error('No system selected. Start with: Given I am working with the "<SYSTEM>" system');
    }
    return this.clients.get(this.currentSystem.name)!;
  }

  graphqlClient(): GraphQLClient {
    const c = this.client();
    if (!(c instanceof GraphQLClient)) {
      throw new Error(`System "${this.currentSystem?.name}" is not configured as graphql in test-data/systems.json`);
    }
    return c;
  }

  soapClient(): SoapClient {
    const c = this.client();
    if (!(c instanceof SoapClient)) {
      throw new Error(`System "${this.currentSystem?.name}" is not configured as soap in test-data/systems.json`);
    }
    return c;
  }

  /** Interpolates {{storedKey}} and ${ENV_VAR} placeholders. */
  resolve(text: string): string {
    return this.dataStore.interpolate(text);
  }

  async disposeClients(): Promise<void> {
    for (const client of this.clients.values()) {
      await client.dispose();
    }
    this.clients.clear();
  }
}

setWorldConstructor(ApiWorld);
