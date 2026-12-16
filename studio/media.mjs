import { mkdir, copyFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import ffmpeg from '@ffmpeg-installer/ffmpeg';

const out = 'public/media';
await mkdir(out, { recursive: true });
const originals = process.env.PORTFOLIO_UPLOADS || join(homedir(), 'portfolio/wp-content/uploads/2026/02');
const coffee = process.env.CABRALES_MEDIA || '../Cabrales/public/media';
const flight = process.env.DXP_MEDIA || '../dxp_hero/my-astro-project/public';
const encode = (...args) => execFileSync(ffmpeg.path, ['-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });

async function portfolio() {
  const screenshots = {
    tonina: 'tonina-portfolio-fotor-20260215113333',
    deseado: 'DeseadoImg-fotor-20260215113623',
    'port-school': 'portschool-portfolio-fotor-20260215113429',
    eifa: 'EIFA-portfolio-fotor-2026021511369',
    cec: 'CIC-portfolio-fotor-20260215113416',
  };
  for (const [id, file] of Object.entries(screenshots)) {
    await sharp(join(originals, `${file}.webp`)).resize(1600).webp({ quality: 89 }).toFile(`${out}/${id}.webp`);
  }
  await sharp('studio/emanuel-retrato.png').webp({ quality: 93 }).toFile(`${out}/emanuel-sanchez.webp`);
  for (const [name, capture] of [
    ['portfolio-wp', 'portfolio-wp-home'],
    ['dxp-fly', 'dxp-fly-hero'],
    ['argentina-at-silicon-valley', 'argentina-at-silicon-valley-home'],
  ]) {
    await sharp(`studio/captures/${capture}-desktop.png`).webp({ quality: 92 }).toFile(`${out}/${name}.webp`);
  }
  for (const file of ['videos/toma-hero-poster.webp', 'images/flight-cabin-detail.webp', 'images/flight-last-frame.webp']) {
    await copyFile(join(flight, file), join(out, file.split('/')[1]));
  }
  encode('-i', join(flight, 'videos/toma-scroll-web.mp4'), '-an', '-pix_fmt', 'yuv420p',
    '-vcodec', 'libx264', '-crf', '21', '-preset', 'slow', '-movflags', '+faststart', `${out}/dxp-fly.mp4`);
  await sharp(join(coffee, 'cabrales-social-v2.jpg')).webp({ quality: 92 }).toFile(`${out}/cabrales.webp`);
  for (const key of ['cafe-desktop', 'cafe-mobile', 'super-desktop', 'origenes-desktop']) {
    await copyFile(join(coffee, `${key}.webp`), `${out}/${key}.webp`);
  }
  encode('-i', join(coffee, 'cabrales-scroll-desktop.mp4'), '-vf', 'setpts=0.55*PTS,scale=1152:-2,fps=30',
    '-an', '-pix_fmt', 'yuv420p', '-vcodec', 'libx264', '-crf', '21', '-movflags', '+faststart', `${out}/cabrales.mp4`);
  await mkdir('public/descargas', { recursive: true });
  for (const [file, slug] of [
    ['elementor-download-button.zip', 'elementor-download-button.zip'],
    ['cahtbot.zip', 'chatbot-elementor.zip'],
    ['woocomerce-sheets.zip', 'woocommerce-sheets.zip'],
  ]) await copyFile(join(originals, file), `public/descargas/${slug}`);
}

async function sequence(name, size) {
  const frames = `studio/frames/${name}`;
  const input = `${frames}/shot-0001.png`;
  await sharp(input).flatten().webp({ quality: 94 }).toFile(`${out}/${name}.webp`);
  if (name === 'horizontal') {
    await sharp(input).resize(1200, 630, { fit: 'contain', background: '#181818' })
      .flatten({ background: '#181818' }).jpeg({ quality: 92 }).toFile(`${out}/emanuel-og.jpg`);
  }
  const dest = `${out}/${name}.mp4`;
  await stat(`${frames}/shot-0072.png`);
  encode('-framerate', '30', '-i', `${frames}/shot-%04d.png`, '-vf', `scale=${size}:flags=lanczos`,
    '-an', '-pix_fmt', 'yuv420p', '-vcodec', 'libx264', '-preset', 'slow', '-g', '4', '-bf', '0',
    '-crf', '19', '-movflags', '+faststart', dest);
  console.log(dest, (await stat(dest)).size);
}

if (!process.argv.includes('--animation')) await portfolio();
if (!process.argv.includes('--work')) {
  await sharp('studio/frames/detail.png').flatten().webp({ quality: 90 }).toFile(`${out}/detail.webp`);
  await sequence('horizontal', '1664:676');
  await sequence('vertical', '920:800');
}
