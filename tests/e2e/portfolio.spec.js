import { expect, test } from '@playwright/test';

const STORAGE = {
  introSeen: 'true',
  lampOn: 'true',
  theme: '"dark"',
};

async function load(page, path = '/') {
  await page.addInitScript((values) => {
    localStorage.setItem('apsr.introSeen', values.introSeen);
    localStorage.setItem('apsr.lampOn', values.lampOn);
    localStorage.setItem('apsr.theme', values.theme);
  }, STORAGE);
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('body')).toBeVisible();
}

function collectPageErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

test('home, recruiter and case-study routes render without horizontal overflow', async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await load(page, '/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Abhay Pratap Singh Rajawat');
  await expect(page.getByRole('link', { name: 'Read FrameNex AI case study' })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Read PrepNexx case study' })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Read Khushi Kirana case study' })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Read VivaMate AI case study' })).toHaveCount(1);

  for (const path of ['/recruiter', '/projects/prepnexx', '/projects/framenex-ai']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#main')).toBeVisible();
    const overflow = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(overflow.scroll, `${path} overflows horizontally`).toBeLessThanOrEqual(overflow.client + 1);
  }

  expect(errors).toEqual([]);
});

test('mobile and tablet layouts do not overflow', async ({ page }) => {
  for (const viewport of [
    { width: 834, height: 1112 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await load(page, '/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(overflow.scroll, `${viewport.width}px overflows horizontally`).toBeLessThanOrEqual(overflow.client + 1);
  }
});

test('studio entrance can be completed and replayed from the footer', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('apsr.introSeen', 'false');
    localStorage.setItem('apsr.lampOn', 'true');
    localStorage.setItem('apsr.theme', '"dark"');
  });
  await page.goto('/');
  const dialog = page.getByRole('dialog', { name: 'Studio entrance' });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('button', { name: /Enter My Studio/i })).toBeFocused();
  await page.getByRole('button', { name: 'Enable ambient sound' }).click();
  await expect(page.getByRole('button', { name: 'Mute ambient sound' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Quiet studio room tone · on')).toBeVisible();
  await page.getByRole('button', { name: /Enter My Studio/i }).click();
  await expect(dialog).toBeHidden({ timeout: 5000 });

  await page.getByRole('button', { name: 'Replay intro' }).scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Replay intro' }).click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden({ timeout: 5000 });
});

test('skills constellation filters the stack and resets', async ({ page }) => {
  await load(page, '/');
  await page.locator('#skills').scrollIntoViewIfNeeded();
  const frontendNode = page.getByRole('button', { name: /^Frontend,/ }).first();
  await frontendNode.click();
  await expect(page.getByRole('tab', { name: 'Frontend' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#skills h3').filter({ hasText: 'Frontend' })).toHaveCount(1);
  await expect(page.locator('#skills h3').filter({ hasText: 'Programming' })).toHaveCount(0);

  await page.getByRole('button', { name: /Show all \d+ skill disciplines/ }).click();
  await expect(page.getByRole('tab', { name: 'All disciplines' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#skills h3').filter({ hasText: 'Programming' })).toHaveCount(1);
});

test('lamp and cord stay above the portrait while pulled, at every breakpoint', async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 360, height: 800 },
  ]) {
    await page.setViewportSize(viewport);
    await load(page, '/');

    for (const theme of ['dark', 'light']) {
      if (theme === 'light') {
        await page.getByRole('button', { name: 'Switch to light theme' }).click();
      }

      const cord = page.locator('[data-lamp-cord]');
      await cord.scrollIntoViewIfNeeded();
      const box = await cord.boundingBox();
      expect(box).not.toBeNull();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 120, { steps: 8 });
      await page.waitForTimeout(120);

      const layout = await page.evaluate(() => {
        const rect = (selector) => {
          const node = document.querySelector(selector);
          if (!node) return null;
          const box = node.getBoundingClientRect();
          return { top: box.top, bottom: box.bottom };
        };
        return {
          shade: rect('[data-lamp-shade]'),
          cord: rect('[data-lamp-cord]'),
          photo: rect('[data-profile-photo]'),
        };
      });

      expect(layout.shade).not.toBeNull();
      expect(layout.cord).not.toBeNull();
      expect(layout.photo).not.toBeNull();
      expect(layout.shade.bottom).toBeLessThanOrEqual(layout.photo.top);
      expect(layout.cord.bottom).toBeLessThanOrEqual(layout.photo.top);

      await page.mouse.up();
      if (theme === 'light') {
        await page.getByRole('button', { name: 'Switch to dark theme' }).click();
      }
    }
  }
});

test('lamp switch toggles on click and persists the preference', async ({ page }) => {
  await load(page, '/');
  const lamp = page.getByRole('switch', { name: 'Turn off studio lamp' });
  await expect(lamp).toHaveAttribute('aria-checked', 'true');
  await lamp.click();
  const off = page.getByRole('switch', { name: 'Turn on studio lamp' });
  await expect(off).toHaveAttribute('aria-checked', 'false');
  expect(await page.evaluate(() => localStorage.getItem('apsr.lampOn'))).toBe('false');
});

test('theme toggle updates the root attribute and storage', async ({ page }) => {
  await load(page, '/');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(root).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => localStorage.getItem('apsr.theme'))).toBe('"light"');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
});

test('command palette traps focus, filters, navigates and restores focus', async ({ page }) => {
  await load(page, '/');
  const opener = page.getByRole('button', { name: 'Open command palette' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Command palette' });
  const input = page.getByRole('combobox', { name: 'Search commands' });
  await expect(dialog).toBeVisible();
  await expect(input).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');

  await input.fill('PrepNexx');
  await expect(page.getByRole('option', { name: /PrepNexx/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.click();
  await input.fill('PrepNexx');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/projects\/prepnexx$/);
});

test('mobile navigation opens and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await load(page, '/');
  const toggle = page.getByRole('button', { name: 'Toggle navigation menu' });
  await toggle.click();
  const menu = page.getByRole('dialog', { name: 'Mobile navigation' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});

test('contact validates fields and reports skipped email delivery honestly', async ({ page }) => {
  await page.route('**/api/contact', (route) =>
    route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, id: '507f1f77bcf86cd799439011', notification: { status: 'skipped' } }),
    }),
  );
  await load(page, '/');
  await page.getByRole('button', { name: 'Send message' }).scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Please enter your name.')).toBeVisible();
  await expect(page.getByText('Please enter a valid email address.')).toBeVisible();

  await page.getByLabel('Full name *').fill('Recruiter Person');
  await page.getByLabel('Email *').fill('recruiter@example.com');
  await page.getByLabel('Subject *').fill('Internship opportunity');
  await page.getByLabel('Message *').fill('We would like to discuss a full-stack internship opportunity.');
  await page.getByRole('button', { name: 'Send message' }).click();

  await expect(page.getByRole('heading', { name: 'Message stored.' })).toBeVisible();
  await expect(page.getByText('Email notifications are not configured in this environment')).toBeVisible();
  await expect(page.getByText('Reference:')).toBeVisible();
  await expect(page.getByText('Message stored and delivered.')).toHaveCount(0);
});

test('contact failure state is honest and offers retry', async ({ page }) => {
  await page.route('**/api/contact', (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Service unavailable' }),
    }),
  );
  await load(page, '/');
  await page.getByLabel('Full name *').fill('Recruiter Person');
  await page.getByLabel('Email *').fill('recruiter@example.com');
  await page.getByLabel('Subject *').fill('Internship opportunity');
  await page.getByLabel('Message *').fill('We would like to discuss a full-stack internship opportunity.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('The message could not be confirmed by the server. Nothing was marked as sent.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Retry/ })).toBeVisible();
});

test('project cards keep honest links and open their case study', async ({ page }) => {
  await load(page, '/');
  const prep = page.getByRole('link', { name: 'Open PrepNexx live site' });
  await prep.scrollIntoViewIfNeeded();
  await expect(prep).toHaveAttribute('href', 'https://prepnexx.vercel.app/');
  await expect(page.getByRole('link', { name: /Open FrameNex AI live site/ })).toHaveCount(0);
  await page.getByRole('link', { name: 'Read Khushi Kirana case study' }).first().click();
  await expect(page).toHaveURL(/\/projects\/khushi-kirana$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Khushi Kirana');
});

test('admin login is private, offline-aware and restores robots metadata', async ({ page }) => {
  await page.route('**/api/admin/me', (route) =>
    route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ message: 'offline' }) }),
  );
  await load(page, '/admin');
  await expect(page.getByRole('heading', { name: 'Sign in to manage the studio.' })).toBeVisible();
  await expect(page.getByText('is not reachable from this environment')).toBeVisible();
  await expect
    .poll(async () => page.evaluate(() => document.querySelector('meta[name="robots"]')?.content))
    .toBe('noindex,nofollow');

  await page.getByRole('link', { name: 'Back to portfolio' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect
    .poll(async () => page.evaluate(() => document.querySelector('meta[name="robots"]') === null))
    .toBe(true);
});

test('admin message panel shows skipped email, retry and honest reply failure', async ({ page }) => {
  const message = {
    _id: '507f1f77bcf86cd799439011',
    fullName: 'Recruiter Person',
    email: 'recruiter@example.com',
    subject: 'Internship opportunity',
    message: 'We would like to discuss a full-stack internship opportunity.',
    company: 'Example Labs',
    reason: 'Internship opportunity',
    read: false,
    archived: false,
    notification: { status: 'skipped', attempts: 1 },
    replies: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await page.route('**/api/admin/me', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ admin: { id: 'admin-1', email: 'admin@example.com', name: 'Admin', role: 'admin', lastLoginAt: null } }),
    }),
  );
  await page.route('**/api/admin/analytics', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ totals: { pageViews: 0, projectViews: 0, resumeDownloads: 0, messages: 1, unread: 1 }, breakdown: [], popularProjects: [], trend: [] }),
    }),
  );
  await page.route('**/api/admin/messages**', (route) => {
    if (route.request().method() !== 'GET') return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ messages: [message] }) });
  });
  await page.route('**/api/admin/messages/*/reply', (route) =>
    route.fulfill({
      status: 502,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Reply could not be delivered because email is not configured.', code: 'REPLY_FAILED' }),
    }),
  );
  await page.route('**/api/admin/messages/*/retry-notification', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ notification: { status: 'skipped', attempts: 2 } }),
    }),
  );

  await load(page, '/admin');
  await expect(page.getByRole('heading', { name: 'Studio control room' })).toBeVisible();
  await page.getByRole('tab', { name: 'Messages' }).click();
  await expect(page.getByText('Email skipped')).toBeVisible();
  await page.getByRole('button', { name: 'Retry email notification' }).click();
  await expect(page.getByRole('button', { name: 'Reply by email' })).toBeVisible();

  await page.getByRole('button', { name: 'Reply by email' }).click();
  await page.getByLabel('Reply to Recruiter Person').fill('Thanks for reaching out.');
  await page.getByRole('button', { name: 'Send reply' }).click();
  await expect(page.getByText('Reply could not be delivered because email is not configured.')).toBeVisible();
});

test('recruiter mode hides chrome for print', async ({ page }) => {
  await load(page, '/recruiter');
  await page.emulateMedia({ media: 'print' });
  const displays = await page.evaluate(() => ({
    nav: getComputedStyle(document.querySelector('nav')).display,
    footer: getComputedStyle(document.querySelector('footer[data-print-hide]')).display,
  }));
  expect(displays.nav).toBe('none');
  expect(displays.footer).toBe('none');
});
