/**
 * Page Object Model base class. A page object describes one logical
 * screen of a web application:
 *  - name:     how feature files refer to it ("Login", "Home")
 *  - path:     URL path used by `When I navigate to the "<name>" page`
 *  - elements: logical element name -> Playwright/CSS selector
 *
 * Selectors live ONLY here — never in feature files or step definitions.
 * To add a page: create a class in src/pages/ and register it in
 * src/pages/registry.ts. The generic UI steps then work immediately.
 */
export abstract class BasePage {
  abstract readonly name: string;
  abstract readonly path: string;
  abstract readonly elements: Record<string, string>;

  selector(elementName: string): string {
    const sel = this.elements[elementName];
    if (!sel) {
      throw new Error(
        `Page "${this.name}" has no element "${elementName}". ` +
        `Known elements: [${Object.keys(this.elements).join(', ')}]. ` +
        `Add it to the page object in src/pages/ instead of hard-coding a selector.`
      );
    }
    return sel;
  }
}
