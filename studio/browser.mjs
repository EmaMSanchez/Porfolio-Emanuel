import assert from 'node:assert/strict';
import { preview } from 'astro';
import puppeteer from 'puppeteer-core';

// Exercise the built site, including real H.264 decoding, without publishing it.
const server = await preview({ server: { port: 4328, host: '127.0.0.1' }, logLevel: 'error' });
const base = `http://127.0.0.1:${server.port}`;
const errors = [];
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(9000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  const checkLayout = async () => {
    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      if (document.documentElement.scrollWidth > innerWidth) return ['document'];
      return [...document.querySelectorAll('a,button,h1,h2,h3,p,summary,video,img')].filter(el => {
        // Off-centre slides deliberately extend past the clipped frame. Check its bounds instead.
        const frame = el.closest('.reel-track picture:not([data-current])')?.closest('.portal');
        const r = (frame && getComputedStyle(frame).overflowX === 'hidden' ? frame : el).getBoundingClientRect();
        return r.width && (r.left < -1 || r.right > innerWidth + 1);
      }).map(el => `${el.className} ${el.innerText || el.src}`);
    });
    assert.deepEqual(overflow, [], `Overflow at ${page.url()} ${page.viewport().width}: ${overflow}`);
  };
  for (const [width, height, filename] of [[1440, 900, 'horizontal'], [390, 844, 'vertical']]) {
    await page.setViewport({ width, height, hasTouch: width < 600 });
    await page.goto(width < 600 ? `${base}/en/` : base);
    await page.waitForSelector('.opening.ready');
    assert.ok((await page.$eval('.signature video', el => el.currentSrc)).endsWith(`${filename}.mp4`));
    assert.ok(await page.$eval('.portal', el => el.inert));
    await checkLayout();
    await page.evaluate(() => scrollTo(0, innerHeight * .4));
    await page.waitForFunction(() => {
      const v = document.querySelector('.signature video');
      return v.currentTime > .9 && v.currentTime < 1.4 && !v.seeking && v.readyState >= 2;
    });
    const brightness = await page.$eval('.signature video', v => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      ctx.drawImage(v, 0, 0, 100, 50);
      return ctx.getImageData(0, 0, 100, 50).data.filter((n, i) => i % 4 === 0 && n > 65).length;
    });
    assert.ok(brightness > 100, 'The video decoded a blank frame');
    await page.evaluate(() => scrollTo(0, innerHeight * 1.05));
    await page.waitForFunction(() => document.querySelector('.signature video').currentTime > 2.3);
    assert.equal(await page.$eval('.portal', el => getComputedStyle(el).clipPath.includes('inset(0%')), true);
    await page.waitForSelector('.portal:not([inert])');
    const featured = await page.$$eval('.project-link', links => links.map(a => a.href));
    const currentProject = () => page.$eval('.reel-link', link => link.href);
    const first = await currentProject();
    await page.waitForFunction(url => document.querySelector('.reel-link').href !== url, {}, first);
    if (width < 600) {
      const swipe = await page.touchscreen.touchStart(100, 220);
      await swipe.move(180, 220);
      await swipe.move(280, 220);
      await swipe.end();
      assert.equal(await currentProject(), first);
      await page.tap('.reel-toggle');
    } else {
      await page.click('.reel-toggle');
    }
    await page.waitForSelector('.reel-toggle.paused');
    assert.equal(await page.$eval('.reel-toggle', el => el.getAttribute('aria-label')),
      width < 600 ? 'Play slideshow' : 'Reproducir carrusel');
    const shown = [];
    for (const _ of featured) {
      await page.$eval('.reel-track', async track => {
        await track.querySelector('[data-current] img').decode();
        await Promise.all(track.getAnimations({ subtree: true }).map(a => a.finished));
      });
      await checkLayout();
      shown.push(await currentProject());
      await page.click('.reel-next');
    }
    assert.equal(await currentProject(), shown[0]);
    assert.deepEqual(new Set(shown), new Set(featured));
    await page.keyboard.press('ArrowLeft');
    assert.equal(await currentProject(), shown.at(-1));
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForFunction(() => document.querySelector('.signature video').currentTime < .1);
    assert.ok(await page.$eval('.portal', el => el.inert));
    if (width < 600) {
      await page.click('.menu-toggle');
      await page.waitForSelector('#mobile-menu', { visible: true });
      await page.keyboard.press('Escape');
      assert.equal(await page.$eval('.menu-toggle', el => el.getAttribute('aria-expanded')), 'false');
    }
    await page.click('a.primary');
    await page.waitForFunction(() => Math.abs(document.querySelector('#proyectos').getBoundingClientRect().top) < 2);
    if (width > 600) {
      const activePreview = () => page.$eval('a.preview[aria-hidden="false"]', el => el.href);
      await page.hover('a.project-link[href*="/port-school/"]');
      assert.match(await activePreview(), /port-school/);
      await page.focus('a.project-link[href*="/dxp-fly/"]');
      assert.match(await activePreview(), /dxp-fly/);
    }
    await page.click('summary');
    assert.equal(await page.$eval('details', el => el.open), true);
    console.log(`${filename}: animated frames, featured carousel, navigation and FAQ OK`);
  }
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  for (const locale of ['/', '/en/']) {
    await page.setViewport({ width: 320, height: 720 });
    await page.goto(base + locale);
    await checkLayout();
    assert.equal(await page.$eval('.signature video', el => el.currentSrc), '');
    const downloads = await page.$$eval('a[download]', items => [...new Set(items.map(item => item.href))]);
    for (const file of downloads) assert.equal((await fetch(file, { method: 'HEAD' })).status, 200);
    const featured = await page.$$eval('a.project-link', items => items.map(el => el.href));
    assert.equal(featured.length, 5);
    await Promise.all([page.waitForNavigation(), page.click('.gallery-link')]);
    assert.equal(page.url(), `${base}${locale}proyectos/`);
    await checkLayout();
    const links = await page.$$eval('.gallery-grid a', items => items.map(el => el.href));
    assert.deepEqual(links.slice(0, featured.length), featured);
    assert.ok(new Set(links).size > featured.length);
    await Promise.all([page.waitForNavigation(), page.click('.gallery .text-link')]);
    assert.equal(page.url(), `${base}${locale}#proyectos`);
    await Promise.all([page.waitForNavigation(), page.click('.security-links a:first-child')]);
    assert.equal(page.url(), `${base}${locale}seguridad/`);
    assert.equal(await page.$eval('.language', a => a.pathname), locale === '/' ? '/en/seguridad/' : '/seguridad/');
    const pdf = await page.$eval('#casos a[download]', a => a.href);
    const handout = await fetch(pdf);
    assert.equal(handout.headers.get('content-type')?.split(';')[0], 'application/pdf');
    assert.equal(Buffer.from(await handout.arrayBuffer()).subarray(0, 5).toString(), '%PDF-');
    for (const toggle of await page.$$('#casos summary')) {
      await toggle.click();
      assert.ok(await toggle.evaluate(el => el.nextElementSibling.offsetHeight > 0));
    }
    await checkLayout();
    await page.click('.log-cover a[href="#formacion"]');
    await page.waitForFunction(() => document.querySelector('.certificate img').naturalWidth > 0);
    assert.equal(new URL(page.url()).hash, '#formacion');
    for (const link of links) {
      await page.goto(link);
      await checkLayout();
      assert.equal(await page.$eval('main.case > .text-link', a => a.href), `${base}${locale}proyectos/`);
      assert.ok(await page.$eval('.case-intro a', a => a.href.startsWith('https://')));
      assert.equal(await page.$eval('.language', a => a.pathname),
        locale === '/' ? '/en' + new URL(link).pathname : new URL(link).pathname.slice(3));
      if (await page.$('video.film')) {
        await page.$eval('video.film', v => v.play());
        await page.waitForFunction(() => document.querySelector('video.film').currentTime > 0);
      }
    }
    console.log(`${locale}: ${links.length} projects, security cases, PDF, certificate, ${downloads.length} home downloads, language switch and reduced motion OK`);
  }
  await page.setJavaScriptEnabled(false);
  await page.goto(base);
  await checkLayout();
  assert.ok(await page.$eval('.signature img', el => el.naturalWidth > 0));
  assert.ok(await page.$eval('.main-links a', el => el.offsetHeight > 0));
  await Promise.all([page.waitForNavigation(), page.click('.gallery-link')]);
  assert.ok(await page.$eval('.gallery-grid a[href$="/tonina/"]', el => el.offsetHeight > 0));
  assert.deepEqual(errors, []);
  console.log('Static fallback and browser errors OK');
} finally {
  await browser.close();
  await server.stop();
}
