import { setWorldConstructor, World, IWorldOptions, setDefaultTimeout } from '@cucumber/cucumber';
import { Page } from '@playwright/test';
import { ApiResponse } from '../../src/clients/BaseApiClient';
import { RestClient } from '../../src/clients/RestClient';
import { GraphQLClient } from '../../src/clients/GraphQLClient';
import { SoapClient } from '../../src/clients/SoapClient';
import { DataStore } from '../../src/core/DataStore';
import { getSystemConfig, SystemConfig } from '../../src/config/systems';
import { BrowserManager } from '../../src/ui/BrowserManager';
import { UIActions } from '../../src/ui/UIActions';
import { BasePage } from '../../src/pages/BasePage';
import { getPageObject } from '../../src/pages/registry';

setDefaultTimeout(Number(process.env.API_TIMEOUT_MS ?? 30000) + 10000);

type AnyClient = RestClient | GraphQLClient | SoapClient;

/**
 * Cucumber World shared across the steps of ONE scenario.
 * API side: active system/client, pending request state, last response.
 * UI side:  browser (lazy via BrowserManager), current page object.
 * Shared:   DataStore for chaining values across steps, systems and
 *           even across UI and API (store UI text, assert via API).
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

  // ---------- UI state ----------
  private browserManagers = new Map<string, BrowserManager>();
  currentBrowser?: BrowserManager;
  currentPage?: BasePage;

  constructor(options: IWorldOptions) {
    super(options);
  }

  /** Selects (and lazily creates) the API client for a named system from test-data/systems.json. */
  useSystem(name: string): void {
    const cfg = getSystemConfig(name);
    if (cfg.type === 'web') {
      throw new Error(
        `System "${name}" is a web application. Use: Given I open the "${name}" web application`
      );
    }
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

  // ---------- UI helpers ----------

  /** Opens (lazily) the browser for a named web system from test-data/systems.json. */
  async openWebApp(name: string): Promise<void> {
    const cfg = getSystemConfig(name);
    if (cfg.type !== 'web') {
      throw new Error(
        `System "${name}" is type "${cfg.type}". Web steps need "type": "web" in test-data/systems.json`
      );
    }
    if (!this.browserManagers.has(cfg.name)) {
      this.browserManagers.set(cfg.name, new BrowserManager(cfg));
    }
    this.currentBrowser = this.browserManagers.get(cfg.name)!;
    await this.currentBrowser.open();
  }

  page(): Page {
    if (!this.currentBrowser) {
      throw new Error('No browser open. Start with: Given I open the "<SYSTEM>" web application');
    }
    return this.currentBrowser.getPage();
  }

  ui(): UIActions {
    return new UIActions(this.page());
  }

  /** Sets the current page object (POM) so element names resolve to selectors. */
  usePage(name: string): BasePage {
    this.currentPage = getPageObject(name);
    return this.currentPage;
  }

  /** Resolves a logical element name to a selector via the current page object. */
  element(elementName: string): string {
    if (!this.currentPage) {
      throw new Error('No page selected. Use: When I navigate to the "<Page>" page (or Given I am on the "<Page>" page)');
    }
    return this.currentPage.selector(elementName);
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

  async disposeBrowsers(): Promise<void> {
    for (const bm of this.browserManagers.values()) {
      await bm.close();
    }
    this.browserManagers.clear();
    this.currentBrowser = undefined;
    this.currentPage = undefined;
  }
}

setWorldConstructor(ApiWorld);
