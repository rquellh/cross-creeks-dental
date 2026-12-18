import type { Locator, Page } from '@playwright/test';

export const MESSAGE = {
  name: 'Test Patient',
  email: 'patient@example.com',
  phone: '555-0100',
  message: 'Do you have an opening on Monday?',
};

export class ContactPage {
  readonly page: Page;
  readonly form: Locator;
  readonly name: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly message: Locator;
  readonly submit: Locator;
  readonly success: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    this.page = page;
    this.form = page.getByTestId('contact-form');
    this.name = page.getByTestId('contact-form-name');
    this.email = page.getByTestId('contact-form-email');
    this.phone = page.getByTestId('contact-form-phone');
    this.message = page.getByTestId('contact-form-message');
    this.submit = page.getByTestId('contact-form-submit');
    this.success = page.getByTestId('contact-form-success');
    this.error = page.getByTestId('contact-form-error');
  }

  async fill(): Promise<void> {
    await this.name.fill(MESSAGE.name);
    await this.email.fill(MESSAGE.email);
    await this.phone.fill(MESSAGE.phone);
    await this.message.fill(MESSAGE.message);
  }
}
