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

(() => {
  const example = document.getElementById('cantor-example');
  const rows = Array.from(example.querySelectorAll('.cantor-row'));
  const steps = rows.map(row => row.querySelector('input'));
  const previous = example.querySelector('.cantor-prev');
  const next = example.querySelector('.cantor-next');
  const play = example.querySelector('.cantor-play');
  const result = example.querySelector('output');
  const last = rows.length - 1;
  let selected = steps.findIndex(input => input.checked);
  let timer = null;
  let paused = false;

  function showStep(index) {
    const isCut = index === selected + 1;
    selected = index;
    steps[index].checked = true;
    rows.forEach((row, position) => {
      row.classList.toggle('is-future', position > index);
      row.classList.toggle('is-cutting', isCut && position === index);
    });
    previous.disabled = index === 0;
    next.disabled = index === last;
    const count = 2 ** index;
    const percent = (100 * count / 3 ** index).toLocaleString('en-US', {
      maximumFractionDigits: 2
    });
    result.textContent = count + (count === 1 ? ' interval' : ' intervals') +
      ' · ' + percent + '% of the original length';
  }

  function stop(allowResume = false) {
    clearInterval(timer);
    timer = null;
    paused = allowResume;
    play.textContent = paused ? 'Resume' : selected === last ? 'Replay' : 'Play';
  }

  function selectStep(index) {
    showStep(index);
    stop();
  }

  steps.forEach((input, index) => {
    input.addEventListener('change', () => selectStep(index));
  });
  previous.addEventListener('click', () => selectStep(selected - 1));
  next.addEventListener('click', () => selectStep(selected + 1));
  play.addEventListener('click', () => {
    if (timer !== null) {
      stop(true);
      return;
    }
    if (!paused) showStep(0);
    paused = false;
    play.textContent = 'Pause';
    timer = setInterval(() => {
      showStep(selected + 1);
      if (selected === last) stop();
    }, 1400);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer !== null) stop(true);
  });
  window.addEventListener('pagehide', () => stop());
  selectStep(selected);
  example.querySelector('.cantor-transport').hidden = false;
})();
