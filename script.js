const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const header = document.querySelector('.site-header');
const sections = Array.from(header.querySelectorAll('nav a[href^="#"]'), link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
})).filter(item => item.section);

let currentLink = null;
let frame = 0;

function updateLocation() {
  frame = 0;
  const headerHeight = header.offsetHeight;
  const readingLine = headerHeight + Math.min(window.innerHeight * .15, 96);
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
  let nextLink = null;

  for (const { link, section } of sections) {
    const { top, bottom } = section.getBoundingClientRect();
    if (top > (atBottom ? window.innerHeight : readingLine)) break;
    if (bottom > readingLine) nextLink = link;
  }
  if (nextLink === currentLink) return;
  currentLink?.removeAttribute('aria-current');
  nextLink?.setAttribute('aria-current', 'location');
  currentLink = nextLink;
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateLocation);
}

function updateHeaderHeight() {
  document.documentElement.style.setProperty('--mast-height', header.offsetHeight + 'px');
  scheduleUpdate();
}

updateHeaderHeight();
new ResizeObserver(updateHeaderHeight).observe(header);
new ResizeObserver(scheduleUpdate).observe(document.querySelector('main'));
window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
