function setupTabs(tabList) {
  const tabs = Array.from(tabList.querySelectorAll('button'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

  function select(index) {
    tabs.forEach((tab, tabIndex) => {
      const selected = index === tabIndex;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[tabIndex].hidden = !selected;
    });
  }

  tabList.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (event) => {
      const next = (index + 1) % tabs.length;
      const previous = (index + tabs.length - 1) % tabs.length;
      const nextIndex = {
        ArrowDown: next,
        ArrowRight: next,
        ArrowUp: previous,
        ArrowLeft: previous,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];

      if (nextIndex === undefined) return;
      event.preventDefault();
      select(nextIndex);
      tabs[nextIndex].focus();
    });
  });
  select(0);
  tabList.hidden = false;
}

document.querySelectorAll('[data-tab-list]').forEach(setupTabs);

const viewer = document.querySelector('.photo-viewer');
const viewerImage = viewer.querySelector('img');
const viewerCaption = viewer.querySelector('figcaption');

document.querySelectorAll('.service-photos figure, .interior-strip figure, .entrance figure').forEach(figure => {
  const image = figure.querySelector('img');
  const caption = figure.querySelector('figcaption')?.textContent || image.alt;
  const trigger = document.createElement('button');
  trigger.className = 'photo-trigger';
  trigger.type = 'button';
  trigger.setAttribute('aria-label', 'Увеличить фото: ' + caption);
  trigger.setAttribute('aria-haspopup', 'dialog');
  image.before(trigger);
  trigger.append(image);
  trigger.addEventListener('click', () => {
    viewerCaption.textContent = caption;
    viewerImage.alt = image.alt;
    viewerImage.src = image.currentSrc || image.src;
    viewer.showModal();
  });
});

viewer.querySelector('.photo-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const {left, top, right, bottom} = viewer.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) viewer.close();
});
viewer.addEventListener('close', () => viewerImage.removeAttribute('src'));

const motionMedia = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const tiltTargets = '.hero-image, .feature-card, .review, .service-photos figure, .interior-strip figure, .entrance figure';

document.addEventListener('pointermove', event => {
  if (!motionMedia.matches || event.pointerType !== 'mouse') return;
  const target = event.target.closest(tiltTargets);
  if (!target) return;
  const {left, top, width, height} = target.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (event.clientX - left) / width));
  const y = Math.min(1, Math.max(0, (event.clientY - top) / height));
  target.style.setProperty('--tilt-x', (0.5 - y) * 7 + 'deg');
  target.style.setProperty('--tilt-y', (x - 0.5) * 7 + 'deg');
  target.style.setProperty('--shine-x', x * 100 + '%');
  target.style.setProperty('--shine-y', y * 100 + '%');
}, {passive: true});

window.Vibe?.mount(document.querySelector('[data-v-page]'));
