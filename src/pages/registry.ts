import { BasePage } from './BasePage';
import { DemoLoginPage } from './DemoLoginPage';
import { DemoHomePage } from './DemoHomePage';

/**
 * Central page registry. Every page object must be registered here so
 * the generic UI steps can resolve pages by name.
 */
const pages: BasePage[] = [new DemoLoginPage(), new DemoHomePage()];

export function registerPage(page: BasePage): void {
  pages.push(page);
}

export function getPageObject(name: string): BasePage {
  const page = pages.find(p => p.name.toLowerCase() === name.toLowerCase());
  if (!page) {
    throw new Error(
      `Unknown page "${name}". Registered pages: [${pages.map(p => p.name).join(', ')}]. ` +
      `Create a page object in src/pages/ and register it in src/pages/registry.ts.`
    );
  }
  return page;
}
