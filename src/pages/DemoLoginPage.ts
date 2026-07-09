import { BasePage } from './BasePage';

/** Login screen of the bundled demo web app (scripts/demo-mock-server.js /app). */
export class DemoLoginPage extends BasePage {
  readonly name = 'Login';
  readonly path = '/app';
  readonly elements: Record<string, string> = {
    username: '#username',
    password: '#password',
    signInButton: '#signInBtn',
    errorMessage: '#errorMsg'
  };
}
