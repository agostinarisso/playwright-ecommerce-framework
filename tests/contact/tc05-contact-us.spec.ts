import { fileURLToPath } from 'node:url';
import { expect, test } from '../../fixtures/index.js';
import contact from '../../testdata/contact.json' with { type: 'json' };
import { appears } from '../../utils/appears.js';

const ATTACHMENT = fileURLToPath(new URL('../../testdata/files/attachment.txt', import.meta.url));

test.describe('TC05 contact us form', { tag: ['@contact'] }, () => {
  test.beforeEach(async ({ contactPage }) => {
    await contactPage.goto();
  });

  test(
    'submit a message with an attachment',
    { tag: '@smoke' },
    async ({ page, contactPage, header }) => {
      await contactPage.fill(contact.message);
      await contactPage.attachment.setInputFiles(ATTACHMENT);
      await expect(contactPage.attachment).toHaveValue(/attachment\.txt$/);

      await contactPage.submit('accept');

      await expect(contactPage.successMessage).toHaveText(
        'Success! Your details have been submitted successfully.',
      );
      await expect(contactPage.submitButton).toBeHidden();
      await expect(page).toHaveURL(/\/contact_us$/);
      await expect(header.signupLoginLink).toBeVisible();
    },
  );

  test('cancelling the confirmation keeps the message unsent', async ({ contactPage }) => {
    await contactPage.fill(contact.message);

    await contactPage.submit('dismiss');

    await expect(contactPage.successMessage).toBeHidden();
    await expect(contactPage.message).toHaveValue(contact.message.message);
  });

  for (const { scenario, email } of contact.invalidEmails) {
    test(`email ${scenario} is rejected`, async ({ page, contactPage }) => {
      let dialogs = 0;
      page.on('dialog', (dialog) => {
        dialogs += 1;
        void dialog.dismiss();
      });
      await contactPage.fill({ ...contact.message, email });

      await contactPage.submitButton.click();

      expect(
        await contactPage.email.evaluate((input: HTMLInputElement) => input.validity.valid),
      ).toBe(false);
      await expect(contactPage.email).toBeFocused();
      await expect(contactPage.successMessage).toBeHidden();
      expect(dialogs).toBe(0);
    });
  }

  test(
    'an accepted message is sent to the server',
    { tag: '@known-defect' },
    async ({ page, contactPage }) => {
      await contactPage.fill(contact.message);
      const messageSent = page
        .waitForRequest(
          (request) => request.method() === 'POST' && /contact_us/.test(request.url()),
          {
            timeout: 10_000,
          },
        )
        .then(
          () => true,
          () => false,
        );

      await contactPage.submit('accept');
      await expect(contactPage.successMessage).toBeVisible();

      test.fail(true, 'BUG-03: success is shown without sending the message');
      expect(await messageSent, 'a POST request is expected').toBe(true);
    },
  );

  test(
    'a message with only an email is rejected',
    { tag: '@known-defect' },
    async ({ contactPage }) => {
      await contactPage.email.fill(contact.message.email);

      await contactPage.submit('accept');

      test.fail(true, 'BUG-04: name, subject and message are not required');
      expect(await appears(contactPage.successMessage), 'success must not be shown').toBe(false);
    },
  );
});
