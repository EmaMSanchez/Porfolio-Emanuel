import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initReel } from './reel';

gsap.registerPlugin(ScrollTrigger);
const opening = document.querySelector<HTMLElement>('.opening')!;
const video = opening.querySelector('video')!;
const still = opening.querySelector('picture')!;
const portal = opening.querySelector<HTMLElement>('.portal')!;
const setReelOpen = initReel(portal);
const portrait = matchMedia('(max-aspect-ratio: 4/5)');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
let trigger: ScrollTrigger | undefined;

// Coalesce seeks so a fast trackpad can never queue dozens of frames.
function setup() {
  trigger?.kill();
  video.onloadeddata = video.onseeked = video.onerror = null;
  video.removeAttribute('src');
  video.load();
  opening.classList.remove('scrub', 'ready');
  setReelOpen(false);
  still.style.opacity = '';
  portal.style.clipPath = '';
  if (motion.matches || connection?.saveData || !video.canPlayType('video/mp4')) return;
  // Fetch the first cover while the video loads, before the opening can reveal it.
  portal.querySelector<HTMLImageElement>('[data-current] img')!.loading = 'eager';
  const filename = portrait.matches ? 'vertical' : 'horizontal';
  video.poster = `/media/${filename}.webp`;
  let target = 0;
  function seek() {
    if (!video.seeking && video.readyState >= 1 && Math.abs(video.currentTime - target) > 1 / 64)
      video.currentTime = target;
  }
  video.onseeked = seek;
  video.onloadeddata = () => {
    opening.classList.add('ready');
    if (trigger) paint(trigger);
  };
  video.onerror = () => {
    trigger?.kill();
    setReelOpen(false);
    opening.classList.remove('scrub', 'ready');
    still.style.opacity = '';
  };
  video.preload = 'auto';
  video.src = `/media/${filename}.mp4`;
  opening.classList.add('scrub');
  const ease = gsap.parseEase('power2.inOut');
  function paint({ progress }: ScrollTrigger) {
    target = Math.round(Math.min(1, progress / .80) * 71) / 30;
    seek();
    const reveal = ease(gsap.utils.clamp(0, 1, (progress - .76) / .24));
    const inset = (1 - reveal) * 50;
    portal.style.clipPath = `inset(${inset}% ${inset}% round ${18 * (1 - reveal)}px)`;
    setReelOpen(reveal >= .95 && opening.classList.contains('ready'));
  }
  trigger = ScrollTrigger.create({
    trigger: opening, start: 'top top', end: 'bottom bottom',
    onUpdate: paint, onRefresh: paint,
  });
}
setup();
motion.addEventListener('change', setup);
portrait.addEventListener('change', setup);
