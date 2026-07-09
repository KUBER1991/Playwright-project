import { BasePage } from './BasePage';

/** Post-login dashboard of the bundled demo web app. */
export class DemoHomePage extends BasePage {
  readonly name = 'Home';
  readonly path = '/app';
  readonly elements: Record<string, string> = {
    welcomeMessage: '#welcomeMsg',
    accountName: '#accountName',
    logoutButton: '#logoutBtn'
  };
}
