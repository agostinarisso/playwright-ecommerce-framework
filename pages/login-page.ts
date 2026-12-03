import type { Locator, Page } from '@playwright/test';
import { clickWhenReady } from '../utils/click-when-ready.js';
import type { User } from '../testdata/types.js';

export class LoginPage {
  readonly loginEmail: Locator;
  readonly loginPassword: Locator;
  readonly loginButton: Locator;
  readonly loginError: Locator;
  readonly signupName: Locator;
  readonly signupEmail: Locator;
  readonly signupButton: Locator;
  readonly signupError: Locator;

  constructor(private readonly page: Page) {
    this.loginEmail = page.getByTestId('login-email');
    this.loginPassword = page.getByTestId('login-password');
    this.loginButton = page.getByTestId('login-button');
    this.loginError = page.getByText('Your email or password is incorrect!');
    this.signupName = page.getByTestId('signup-name');
    this.signupEmail = page.getByTestId('signup-email');
    this.signupButton = page.getByTestId('signup-button');
    this.signupError = page.getByText('Email Address already exist!');
  }

  requiredField(name: string): Locator {
    return name === 'email' ? this.loginEmail : this.loginPassword;
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.loginEmail.fill(email);
    await this.loginPassword.fill(password);
    await clickWhenReady(this.loginButton);
  }

  async startSignup(user: Pick<User, 'name' | 'email'>): Promise<void> {
    await this.signupName.fill(user.name);
    await this.signupEmail.fill(user.email);
    await clickWhenReady(this.signupButton);
  }
}
