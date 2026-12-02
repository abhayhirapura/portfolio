import { chromium } from '@playwright/test';
import fs from 'node:fs';

const out = '/tmp/apsr-audit';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
const sizes = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 834, height: 1112 },
  { name: 'mobile', width: 390, height: 844 },
];
for (const size of sizes) {
  const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1 });
  await context.addInitScript(() => {
    localStorage.setItem('apsr.introSeen', 'true');
    localStorage.setItem('apsr.lampOn', 'true');
    localStorage.setItem('apsr.theme', '"dark"');
  });
  const page = await context.newPage();
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`[${size.name}] console: ${msg.text()}`); });
  page.on('pageerror', (err) => errors.push(`[${size.name}] pageerror: ${err.message}`));
  await page.goto('http://localhost:4177/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const pageHeight = await page.evaluate(() => document.body.scrollHeight);
  const step = Math.max(400, Math.round(size.height * 0.7));
  for (let y = 0; y < pageHeight; y += step) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(140);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);

  await page.screenshot({ path: `${out}/${size.name}-home.png`, fullPage: true });
  await page.screenshot({ path: `${out}/${size.name}-hero.png` });

  const skills = page.locator('#skills');
  await skills.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${size.name}-skills.png` });

  if (size.name === 'desktop') {
    const node = page.getByRole('button', { name: /^Frontend,/ }).first();
    if (await node.count()) {
      await node.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${out}/${size.name}-skills-selected.png` });
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.getByRole('button', { name: /Open command palette|Search/ }).first().click().catch(() => {});
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${size.name}-palette.png` });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  if (size.name === 'mobile') {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${size.name}-menu.png` });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  await page.goto('http://localhost:4177/recruiter', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${size.name}-recruiter.png`, fullPage: true });
  await page.goto('http://localhost:4177/projects/prepnexx', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${size.name}-project.png`, fullPage: true });
  const overflow = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
  if (overflow.scrollWidth > overflow.clientWidth + 1) errors.push(`[${size.name}] horizontal overflow ${overflow.scrollWidth} > ${overflow.clientWidth}`);
  await context.close();
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'No console or overflow errors');
