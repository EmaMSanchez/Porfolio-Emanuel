import { dev } from 'astro';
import puppeteer from 'puppeteer-core';
import { writeFile } from 'node:fs/promises';
import { basename } from 'node:path';

// Export only the public case studies. No original documents or network services required.
const server = await dev({ server: { port: 4328, host: '127.0.0.1' }, logLevel: 'error' });
try {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
  });
  try {
    const page = await browser.newPage();
    await page.emulateMediaType('print');
    for (const locale of ['/', '/en/']) {
      await page.goto(`http://127.0.0.1:${server.address.port}${locale}seguridad/`);
      const file = await page.$eval('#casos a[download]', link => link.pathname);
      await page.evaluate(() => {
        document.querySelectorAll('#casos details').forEach(item => { item.open = true; });
        document.title = `${document.querySelector('#study-heading').textContent} | ${document.title}`;
      });
      const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
      await writeFile(`public/descargas/${basename(file)}`, pdf);
      console.log(`${file}: ${pdf.length} bytes`);
    }
  } finally {
    await browser.close();
  }
} finally {
  await server.stop();
}
