const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const themeToggle = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');

function setDarkMode(enabled) {
  const root = document.documentElement;
  root.dataset.theme = enabled ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(enabled));
  themeToggle.title = enabled ? 'Switch to light mode' : 'Switch to dark mode';
  themeColor.content = getComputedStyle(root).getPropertyValue('--paper').trim();
}

setDarkMode(document.documentElement.dataset.theme === 'dark');
themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
  setDarkMode(document.documentElement.dataset.theme !== 'dark');
  try {
    localStorage.setItem('theme', document.documentElement.dataset.theme);
  } catch {
    // The switch still works for this page when storage is unavailable.
  }
});

const header = document.querySelector('.site-header');
const navigation = header.querySelector('nav');
const sections = Array.from(navigation.querySelectorAll('a[href^="#"]'), link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
})).filter(item => item.section);

// On small screens, the links work as a disclosure. Without JS they stay visible.
const menuToggle = header.querySelector('.menu-toggle');
const narrowScreen = window.matchMedia('(max-width: 47rem)');
menuToggle.hidden = false;

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  if (open) positionDot();
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
function closeOutsideMenu(event) {
  if (!menuToggle.contains(event.target) && !navigation.contains(event.target)) {
    setMenu(false);
  }
}
document.addEventListener('pointerdown', closeOutsideMenu);
document.addEventListener('focusin', closeOutsideMenu);
narrowScreen.addEventListener('change', () => setMenu(false));

let currentLink = null;
let frame = 0;

function positionDot() {
  navigation.classList.toggle('has-current', Boolean(currentLink));
  if (!currentLink) return;
  const x = currentLink.offsetLeft + currentLink.offsetWidth;
  const y = currentLink.offsetTop + currentLink.offsetHeight / 2;
  navigation.style.setProperty('--dot-x', x + 'px');
  navigation.style.setProperty('--dot-y', y + 'px');
}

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
  positionDot();
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateLocation);
}

function updateHeaderHeight() {
  document.documentElement.style.setProperty('--mast-height', header.offsetHeight + 'px');
  positionDot();
  scheduleUpdate();
}

updateHeaderHeight();
const headerObserver = new ResizeObserver(updateHeaderHeight);
headerObserver.observe(header);
headerObserver.observe(navigation);
document.fonts.ready.then(updateHeaderHeight);
new ResizeObserver(scheduleUpdate).observe(document.querySelector('main'));
window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
