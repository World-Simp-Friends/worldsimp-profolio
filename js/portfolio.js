'use strict';

const $ = selector => document.querySelector(selector);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const byId = new Map(events.map(event => [event.id, event]));
const {t} = i18n;
const baseTitle = document.title;
const dialog = $('dialog');
const workURL = work => '#work/' + work.id;
const number = n => String(n).padStart(2, '0');

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function externalLink(label, href) {
  const link = element('a', '', label);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.append($('#event-card').content.querySelector('svg').cloneNode(true));
  return link;
}

const mast = $('.mast');
const mediaPage = document.documentElement.classList.contains('media-page');
const menu = $('.menu');
const navigation = $('#navigation');
const easeOut = 'cubic-bezier(.22,.75,.2,1)';

function setupLanguage() {
  const picker = $('.locale');
  const trigger = $('.locale-trigger');
  const code = $('.locale-code');
  const list = $('#language-options');
  const options = [...list.children];

  function toggle(open, focus = false) {
    if (open) setMenu(false);
    trigger.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
    if (focus) (open ? list.querySelector('[aria-pressed=true]') : trigger).focus({preventScroll:true});
  }

  function render() {
    document.documentElement.lang = i18n.locale;
    i18n.apply();
    code.textContent = i18n.locale.toUpperCase();
    for (const option of options) {
      const selected = option.lang === i18n.locale;
      option.setAttribute('aria-pressed', String(selected));
      if (selected) trigger.setAttribute('aria-label', t('language') + ' · ' + option.lastChild.textContent);
    }
    $('meta[name="description"]').content = 'World Simp & Friends — ' + t('description');
    $('meta[property="og:description"]').content = t('description');
    if (!mediaPage) {
      const caption = $('.about-frame time');
      caption.textContent = i18n.date(caption.dateTime.split('-').reverse().join('.'));
    }
    document.dispatchEvent(new Event('localechange'));
  }

  function updateAddress() {
    const url = new URL(location.href);
    if (url.searchParams.get('lang') === i18n.locale) return;
    url.searchParams.set('lang', i18n.locale);
    history.replaceState(history.state, '', url);
  }

  function choose(language) {
    toggle(false, true);
    const previous = i18n.locale;
    i18n.select(language);
    updateAddress();
    if (language === previous) return;
    // Keep the current row in view even if the paragraphs above change height.
    const anchor = document.elementFromPoint(innerWidth / 2, innerHeight * .38)
      ?.closest('.event, .events-grid, .about-copy p, section, footer, .work, .page');
    const top = anchor?.getBoundingClientRect().top;
    render();
    if (anchor?.isConnected) {
      const delta = anchor.getBoundingClientRect().top - top;
      if (Math.abs(delta) > 1) window.scrollBy({top:delta,behavior:'instant'});
    }
    if (motion.matches) return;
    const visible = [...document.querySelectorAll('.locale-code, #navigation a, .ticket span, .continue span, main [data-i18n], footer [data-i18n], .years button:first-child, .more-label, .event-meta .type, .event-meta .date')]
      .filter(el => {
        if (el.dataset.i18n && t(el.dataset.i18n, previous) === t(el.dataset.i18n)) return false;
        const box = el.getBoundingClientRect();
        return box.width && box.bottom > 0 && box.top < innerHeight;
      });
    for (const el of visible) {
      el.getAnimations().filter(a => a.id === 'translate-label').forEach(a => a.cancel());
      el.animate([{opacity:.2, transform:'translateY(.28em)'},{opacity:1,transform:'none'}],
        {id:'translate-label',duration:el === code ? 200 : 270,easing:easeOut});
    }
  }

  trigger.addEventListener('click', e => toggle(list.hidden, list.hidden && e.detail === 0));
  options.forEach(option => option.addEventListener('click', () => choose(option.lang)));
  picker.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !list.hidden) {
      e.preventDefault();
      toggle(false, true);
      return;
    }
    if (!['ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
    e.preventDefault();
    if (list.hidden) return toggle(true, true);
    const step = e.key === 'ArrowUp' ? -1 : 1;
    const index = (options.indexOf(document.activeElement) + step + options.length) % options.length;
    options[e.key === 'Home' ? 0 : e.key === 'End' ? options.length - 1 : index].focus();
  });
  function dismissOutside(e) {
    if (!list.hidden && !picker.contains(e.target)) toggle(false);
  }
  document.addEventListener('pointerdown', dismissOutside);
  document.addEventListener('focusin', dismissOutside);
  // Keep shared links in the selected language, including after Back to an older section.
  if (i18n.locale !== 'vi') updateAddress();
  window.addEventListener('popstate', () => {
    if (i18n.locale !== 'vi' || new URL(location.href).searchParams.has('lang')) updateAddress();
  });
  render();
}

function trackYearSelection(group) {
  function align() {
    const selected = group.querySelector('[aria-pressed=true]');
    if (!selected) return;
    const {offsetLeft, offsetWidth} = selected;
    group.style.setProperty('--left', offsetLeft + 'px');
    group.style.setProperty('--width', offsetWidth);
  }
  const observer = new ResizeObserver(align);
  observer.observe(group);
  for (const item of group.children) observer.observe(item);
  return align;
}

// Give each wheel notch a short ease-out. Measure elapsed time, not page position:
// consecutive notches overlap without restarting the animation or losing distance.
function setupWheelScroll() {
  const enabled = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  const duration = 140;
  const ticks = [];
  let frameId = 0;
  let nativeUntil = 0;

  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    ticks.length = 0;
  }

  function step(now) {
    let delta = 0;
    for (const tick of ticks) {
      const progress = Math.min(1, Math.max(0, now - tick.start) / duration);
      const position = Math.round(tick.distance * (1 - (1 - progress) ** 3));
      delta += position - tick.applied;
      tick.applied = position;
    }
    while (ticks.length && now - ticks[0].start >= duration) ticks.shift();
    if (delta) window.scrollBy({top:delta, behavior:'instant'});
    frameId = ticks.length ? requestAnimationFrame(step) : 0;
  }

  function wheel(e) {
    if (e.defaultPrevented || !e.cancelable || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey ||
        e.deltaMode === WheelEvent.DOM_DELTA_PAGE || dialog.open ||
        e.target.closest?.('.mast nav.open, #language-options, input, textarea, select, [contenteditable]')) {
      return stop();
    }
    const now = performance.now();
    const lines = e.deltaMode === WheelEvent.DOM_DELTA_LINE;
    // Trackpads share the wheel API. Leave continuous gestures and their momentum alone.
    const continuous = !lines && (Math.abs(e.deltaY) < 24 || !Number.isInteger(e.deltaY));
    if (now < nativeUntil || e.deltaX || !e.deltaY || continuous) {
      nativeUntil = now + 180;
      return stop();
    }
    e.preventDefault();
    const distance = lines ? e.deltaY * 16 : e.deltaY;
    if (ticks.length && ticks[0].distance * distance < 0) stop();
    ticks.push({start:now, distance, applied:0});
    if (!frameId) frameId = requestAnimationFrame(step);
  }

  function sync() {
    stop();
    document.removeEventListener('wheel', wheel);
    if (enabled.matches) document.addEventListener('wheel', wheel, {passive:false});
  }
  enabled.addEventListener('change', sync);
  sync();
  for (const type of ['pointerdown','touchstart','keydown','popstate','pagehide','blur']) {
    window.addEventListener(type, stop, {passive:true});
  }
}

function setupNavigation() {
  const links = [...navigation.children];
  const sections = links.map(link => $(link.hash));
  let current, reading, atEnd = false, observer;

  function highlight() {
    let next = links[sections.indexOf(reading)];
    if (atEnd) {
      // On a tall screen Partners and Contact can share the same scroll position.
      const target = links.findIndex(link => link.hash === location.hash);
      next = target >= 0 && sections[target].getBoundingClientRect().top >= mast.offsetHeight - 1
        ? links[target] : links.at(-1);
    }
    if (next === current) return;
    current?.removeAttribute('aria-current');
    current = next;
    current?.setAttribute('aria-current', 'location');
    mast.classList.toggle('solid', !!current);
  }

  // One narrow reading band works for both the long event grid and short sections.
  function observeSections() {
    const line = Math.round(innerHeight * .38);
    observer?.disconnect();
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) reading = entry.target;
      }
      highlight();
    }, {rootMargin:'-' + line + 'px 0px -' + (innerHeight - line - 1) + 'px 0px'});
    for (const section of [$('.opening'), ...sections]) observer.observe(section);
  }
  observeSections();
  window.addEventListener('resize', observeSections);
  window.addEventListener('hashchange', highlight);
  // The short footer can reach the end of the page without crossing the band.
  new IntersectionObserver(([entry]) => {
    atEnd = entry.intersectionRatio >= .98;
    highlight();
  }, {threshold:.98}).observe($('.colophon'));

  // Any new input interrupts a section jump, including a single wheel notch.
  let jump;
  document.addEventListener('click', e => {
    const link = e.target.closest('#navigation a, .brand, .continue, .about-copy .textlink, .up');
    if (!link || motion.matches || e.defaultPrevented || e.button !== 0 ||
        e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    jump?.abort();
    const from = window.scrollY;
    const top = from + target.getBoundingClientRect().top - mast.offsetHeight;
    const end = Math.max(0, Math.min(top, document.documentElement.scrollHeight - innerHeight));
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    const distance = end - from;
    const duration = Math.min(600, 210 + 155 * Math.sqrt(Math.abs(distance) / innerHeight));
    const controller = new AbortController();
    jump = controller;
    const stop = () => controller.abort();
    for (const type of ['wheel','touchstart','pointerdown','keydown','popstate','pagehide']) {
      window.addEventListener(type, stop, {passive:true, signal:controller.signal});
    }
    motion.addEventListener('change', stop, {signal:controller.signal});
    const start = performance.now();
    function step(now) {
      if (controller.signal.aborted) return;
      const progress = Math.abs(distance) < 2 ? 1 : Math.min(1, Math.max(0, now - start) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      window.scrollTo({top:from + distance * eased, behavior:'instant'});
      if (progress < 1) return requestAnimationFrame(step);
      stop();
      highlight();
      target.setAttribute('tabindex', '-1');
      target.focus({preventScroll:true});
    }
    requestAnimationFrame(step);
  });
}

function setMenu(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  mast.classList.toggle('expanded', open);
}
menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
document.addEventListener('click', event => {
  if (navigation.classList.contains('open') && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
mast.addEventListener('focusout', event => {
  if (event.relatedTarget && !mast.contains(event.relatedTarget)) setMenu(false);
});

// The event grid and the small previews never need to decode camera-size files.
function previewURL(work, width) {
  if (work.useOriginal) return work.photo;
  return work.photo.replace('assets/imgs/', 'assets/previews/' + width + '/');
}

function setupWorks() {
  const grid = $('#event-list');
  const template = $('#event-card');
  const years = $('.years');
  const cards = events.map(work => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.href = workURL(work);
    const image = card.querySelector('img');
    if (!work.useOriginal) {
      image.sizes = 'auto, (max-width:600px) 88vw, (max-width:1000px) 44vw, (max-width:1100px) 29vw, min(27vw, 465px)';
      image.srcset = previewURL(work, 480) + ' 480w, ' + previewURL(work, 960) + ' 960w';
      image.onerror = () => { image.removeAttribute('srcset'); image.onerror = null; };
    }
    image.src = work.photo;
    const year = work.date.slice(-4);
    card.querySelector('h3 span').textContent = work.title;
    grid.append(card);
    return {card, year, work};
  });

  const alignUnderline = trackYearSelection(years);
  const running = new Map();
  function move(card, start, delay = 0) {
    const animation = card.animate([start, {opacity:1, transform:'none'}],
      {duration:340, delay, easing:easeOut, fill:'backwards'});
    running.set(card, animation);
    animation.onfinish = () => {
      if (running.get(card) === animation) running.delete(card);
    };
  }

  // Only introduce rows arriving at the bottom. A direct link or fast jump is ready immediately.
  const reveal = new IntersectionObserver(entries => {
    let column = 0;
    for (const {target:card, isIntersecting, boundingClientRect:box} of entries) {
      if (!isIntersecting || !box.width) continue;
      reveal.unobserve(card);
      if (motion.matches || box.top < innerHeight * .82 || card.matches(':focus-within')) continue;
      move(card, {opacity:.3,transform:'translateY(16px)'}, column++ * 38);
    }
  });
  cards.forEach(({card}) => reveal.observe(card));
  grid.addEventListener('focusin', e => running.get(e.target.closest('.event'))?.finish());

  const mobile = matchMedia('(max-width:760px)');
  const limit = 6;
  const more = $('.more-events');
  const total = $('#total');
  let expanded = false;
  let remaining = [];

  function translateMore() {
    $('.more-label').textContent = t('moreEvents').replace('{count}', remaining.length);
  }

  function updateList() {
    const year = years.querySelector('[aria-pressed=true]').value;
    const maxVisible = mobile.matches && !expanded ? limit : Infinity;
    let count = 0;
    remaining = [];
    for (const item of cards) {
      const matches = !year || item.year === year;
      if (matches) count++;
      item.card.hidden = !matches || count > maxVisible;
      if (matches && count > maxVisible) remaining.push(item);
    }
    total.textContent = number(count);
    more.hidden = !remaining.length;
    if (more.hidden) return;
    translateMore();
    $('.more-photos').replaceChildren(...remaining.slice(0, 3).map(({work}) => {
      const image = new Image();
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.src = previewURL(work, 480);
      return image;
    }));
  }

  more.addEventListener('click', () => {
    const first = remaining[0].card;
    expanded = true;
    updateList();
    first.focus({preventScroll:true});
    first.scrollIntoView({block:'nearest'});
  });
  mobile.addEventListener('change', updateList);

  function applyFilter(selected) {
    if (selected.getAttribute('aria-pressed') === 'true') return;
    const previous = motion.matches ? null : cards.map(({card}) => card.getBoundingClientRect());
    for (const animation of running.values()) animation.cancel();
    running.clear();
    for (const button of years.children) button.setAttribute('aria-pressed', String(selected === button));
    expanded = false;
    updateList();

    // Read the final layout together before starting any animations.
    const current = previous && cards.map(({card}) => card.getBoundingClientRect());
    alignUnderline();
    if (!previous) return;
    total.animate([{opacity:.25,transform:'translateY(.4em)'},{opacity:1,transform:'none'}],
      {duration:230,easing:easeOut});
    let incoming = 0;
    cards.forEach(({card}, index) => {
      const before = previous[index], after = current[index];
      if (!after.width || after.bottom < 0 || after.top > innerHeight) return;
      reveal.unobserve(card);
      if (before.width && before.top < innerHeight && before.bottom > 0) {
        const dx = before.left - after.left, dy = before.top - after.top;
        if (dx || dy) move(card, {transform:'translate(' + dx + 'px,' + dy + 'px)'});
      } else {
        move(card, {opacity:0,transform:'translateY(14px)'}, Math.min(incoming++, 3) * 30);
      }
    });
  }

  for (const year of ['', ...new Set(cards.map(item => item.year))]) {
    const button = element('button', '', year || t('all'));
    button.value = year;
    button.setAttribute('aria-controls', grid.id);
    button.setAttribute('aria-pressed', String(!year));
    button.onclick = () => applyFilter(button);
    years.append(button);
  }
  updateList();
  function translateCards() {
    years.firstElementChild.textContent = t('all');
    if (!more.hidden) translateMore();
    for (const {card, work} of cards) {
      card.querySelector('.date').textContent = i18n.date(work.date);
      card.querySelector('.type').textContent = t(work.type);
    }
    alignUnderline();
  }
  document.addEventListener('localechange', translateCards);
  translateCards();
}

function setupPartners() {
  const strip = $('.logo-strip');
  const logos = $('.logos');
  // The second list fills the viewport while the first slides out.
  const copy = logos.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  strip.style.setProperty('--count', logos.children.length);
  strip.append(copy);
  new IntersectionObserver(([entry]) => {
    strip.classList.toggle('running', entry.isIntersecting);
  }).observe(strip);
}

const gallery = $('.gallery');
const frame = $('.photo-frame');
const picture = $('.gallery img');
const story = $('.story');
// The enlarged photo is wider than a portrait viewport. Leave touch scrolling to the browser.
const centerPhoto = new ResizeObserver(() => {
  frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
});
centerPhoto.observe(picture);
centerPhoto.observe(frame);

// Measure the visible image, excluding the letterboxing of a full-screen photo.
function photoBounds(centered = false) {
  const rect = picture.getBoundingClientRect();
  const scale = Math.min(rect.width / picture.naturalWidth, rect.height / picture.naturalHeight);
  const width = picture.naturalWidth * scale;
  return {
    width, x: centered ? (innerWidth - width) / 2 : rect.x + (rect.width - width) / 2,
    y:rect.y + (rect.height - picture.naturalHeight * scale) / 2
  };
}

let finishZoom;
function setExpanded(expanded, animate = true) {
  cancelPhotoTransition?.();
  finishZoom?.();
  resetSlide();
  const from = animate && !motion.matches && picture.naturalWidth ? photoBounds() : null;
  dialog.classList.toggle('expanded', expanded);
  gallery.setAttribute('aria-pressed', String(expanded));
  gallery.setAttribute('aria-label', t(expanded ? 'shrink' : 'zoom'));
  $('.close').setAttribute('aria-label', t(expanded ? 'return' : 'close'));
  story.scrollTop = 0;
  if (!from) return;

  // A temporary, fixed copy can move outside the scrollable story in both directions.
  const to = photoBounds(expanded);
  if (!from.width || !to.width) return;
  const copy = picture.cloneNode();
  copy.alt = '';
  copy.className = 'zoom-photo';
  copy.style.width = to.width + 'px';
  dialog.append(copy);
  picture.style.visibility = 'hidden';
  const position = box => ({transform:'translate(' + box.x + 'px,' + box.y + 'px) scale(' + box.width / to.width + ')'});
  const flight = copy.animate([position(from), position(to)],
    {duration:expanded ? 350 : 275, easing:easeOut, fill:'both'});
  finishZoom = flight.onfinish = () => {
    flight.onfinish = null;
    copy.remove();
    picture.style.visibility = '';
    finishZoom = null;
  };
}
gallery.onclick = () => setExpanded(!dialog.classList.contains('expanded'));

const neighbor = direction => $(direction > 0 ? '.next-work' : '.back-work');
const translate = amount => 'translateX(' + (100 * amount) + '%)';
let drag, preview, slide;
function resetSlide() {
  drag = null;
  slide?.cancel();
  slide = null;
  picture.style.transform = '';
  preview?.remove();
  preview = null;
}

// Both completion and cancellation continue from the exact offset under the finger.
function slidePhoto(direction, progress, previous) {
  const duration = Math.max(150, 360 * (1 - progress));
  const play = (image, start, end) => image.animate(
    [{transform:translate(start)}, {transform:translate(end)}],
    {duration, easing:easeOut, fill:'both'});
  preview = previous;
  preview.alt = '';
  if (!preview.isConnected) frame.append(preview);
  play(preview, -direction * progress, -direction);
  slide = play(picture, direction * (1 - progress), 0);
  slide.onfinish = event => {
    if (slide === event.target) resetSlide();
  };
}

// Pan vertically as usual. A horizontal drag directly moves the two adjoining photos.
gallery.addEventListener('touchstart', e => {
  if (dialog.classList.contains('expanded')) return;
  resetSlide();
  if (e.touches.length !== 1) return;
  const {clientX:x,clientY:y} = e.touches[0];
  drag = {x, y, width:frame.clientWidth, direction:0, progress:0};
}, {passive:true});
gallery.addEventListener('touchmove', e => {
  if (!drag) return;
  if (e.touches.length !== 1) return resetSlide();
  const dx = drag.x - e.touches[0].clientX;
  const dy = drag.y - e.touches[0].clientY;
  if (!drag.direction) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 9) return;
    if (Math.abs(dx) < Math.abs(dy) * 1.3) return resetSlide();
    drag.direction = Math.sign(dx);
  }
  drag.progress = Math.max(0, Math.min(1, dx * drag.direction / drag.width));
  if (motion.matches) return;
  if (!preview) {
    preview = neighbor(drag.direction).querySelector('img').cloneNode();
    frame.append(preview);
  }
  picture.style.transform = translate(-drag.direction * drag.progress);
  preview.style.transform = translate(drag.direction * (1 - drag.progress));
}, {passive:true});
gallery.addEventListener('touchcancel', resetSlide);
gallery.addEventListener('touchend', () => {
  if (!drag) return;
  const {progress,direction,width} = drag;
  if (progress * width >= Math.min(70, width * .18)) {
    neighbor(direction).click();
  } else if (progress && preview && !motion.matches) {
    drag = null;
    slidePhoto(-direction, 1 - progress, preview);
  } else resetSlide();
}, {passive:true});
dialog.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  if (dialog.classList.contains('expanded') && frame.scrollWidth > frame.clientWidth) {
    frame.scrollBy({left:frame.clientWidth * (e.key === 'ArrowRight' ? .6 : -.6)});
    return;
  }
  neighbor(e.key === 'ArrowRight' ? 1 : -1).click();
});

function setNeighbor(link, work) {
  link.href = workURL(work);
  link.querySelector('strong').textContent = work.title;
  link.querySelector('img').src = previewURL(work, 480);
}

function showSequence(work) {
  const year = $('.years [aria-pressed=true]').value;
  const list = year && work.date.endsWith(year) ? events.filter(item => item.date.endsWith(year)) : events;
  const index = list.indexOf(work);
  $('.work-number span').textContent = number(index + 1);
  $('.work-number small').textContent = '/ ' + number(list.length);
  setNeighbor($('.back-work'), list[(index + list.length - 1) % list.length]);
  setNeighbor($('.next-work'), list[(index + 1) % list.length]);
}

function showBrief(work) {
  const localized = i18n.event(work);
  $('.when strong').textContent = localized.date;
  $('.when span').textContent = localized.city;
  $('.format span').textContent = localized.type;
  $('.format span:last-child').textContent = work.category;
  $('#title').textContent = work.title;
  $('#story-copy').textContent = localized.brief;
  const facts = $('.facts');
  facts.replaceChildren();
  const labels = {role:t('role'), attendees:t('attendance'), duration:t('duration')};
  for (const key of work.factOrder ?? Object.keys(labels)) {
    if (localized[key]) facts.append(element('dt','',labels[key]),element('dd','',localized[key]));
  }
  $('.sources').replaceChildren(...work.links.map(([label,href]) => externalLink(t(label),href)));
}

let resetCopy;
// Keep the already decoded preview visible during the view transition, even on slow links.
function showPhoto(work, preview) {
  picture.alt = work.title;
  if (!preview?.complete || !preview.naturalWidth || work.useOriginal) {
    picture.src = work.photo;
    return;
  }
  picture.src = preview.currentSrc;
  const full = new Image();
  full.src = work.photo;
  full.decode().then(() => {
    if (dialog.open && dialog.dataset.work === workURL(work)) picture.src = full.src;
  }).catch(() => { /* Keep the preview if the original is unavailable. */ });
}

function displayProject(work, direction) {
  const switching = dialog.open;
  const source = direction ? neighbor(direction).querySelector('img') :
    $('.event[href="' + workURL(work) + '"] img');
  const progress = drag?.progress || 0;
  const previous = switching && direction && !motion.matches && picture.complete
    ? picture.cloneNode() : null;
  resetSlide();
  dialog.dataset.work = workURL(work);
  document.title = work.title + ' — ' + baseTitle;
  showPhoto(work, source);
  showSequence(work);
  showBrief(work);
  $('.copy-link').classList.remove('copied');
  $('.copy-link span').textContent = t('copy');
  clearTimeout(resetCopy);
  if (!switching) dialog.showModal();
  story.scrollTop = 0;
  if (previous) {
    previous.style.transform = '';
    slidePhoto(direction, progress, previous);
  }
  if (switching && !motion.matches) {
    for (const panel of [$('.when'), $('.brief'), $('.work-number span')]) {
      panel.getAnimations().forEach(animation => animation.cancel());
      panel.animate([{opacity:0,transform:'translateX(' + (direction * 18) + 'px)'}, {opacity:1,transform:'none'}],
        {duration:260, easing:easeOut});
    }
  }
}

// Mark just the two matching images for the duration of a same-document transition.
let cancelPhotoTransition;
function changePhoto(card, opening, update) {
  const thumb = card?.querySelector('img');
  const rect = thumb?.getBoundingClientRect();
  const visible = rect?.width && rect.top < innerHeight && rect.bottom > mast.offsetHeight;
  if (motion.matches || !document.startViewTransition || !thumb?.naturalWidth || !visible) {
    update(visible);
    return;
  }
  const [start, end] = opening ? [thumb, picture] : [picture, thumb];
  const root = document.documentElement;
  root.dataset.photo = opening ? 'open' : 'close';
  start.style.viewTransitionName = 'event-photo';
  const transition = document.startViewTransition(() => {
    if (cancelPhotoTransition !== cancel) return;
    start.style.viewTransitionName = '';
    update(visible);
    end.style.viewTransitionName = 'event-photo';
  });
  function cleanup() {
    if (cancelPhotoTransition !== cancel) return;
    start.style.viewTransitionName = '';
    end.style.viewTransitionName = '';
    delete root.dataset.photo;
    cancelPhotoTransition = null;
  }
  function cancel() {
    // Skipping a pending snapshot rejects ready even when finished resolves.
    transition.ready.catch(() => {});
    transition.skipTransition();
    cleanup();
  }
  cancelPhotoTransition = cancel;
  transition.finished.then(cleanup, cleanup);
}

// Only one history entry per dialog session. Browser Back returns to the exact list position.
function route(direction = 0) {
  finishZoom?.();
  // Back/Forward may arrive before the previous snapshot has been taken.
  cancelPhotoTransition?.();
  const slug = location.hash.match(/^#work\/([a-z0-9-]+)$/)?.[1];
  const work = byId.get(slug);
  if (work) {
    const {cardID} = history.state || {};
    const card = !dialog.open && cardID === work.id ? $('.event[href="' + workURL(work) + '"]') : null;
    changePhoto(card, true, () => displayProject(work, direction));
    return;
  }
  if (dialog.open) {
    resetSlide();
    if (dialog.classList.contains('expanded')) setExpanded(false, false);
    const card = story.scrollTop === 0 ? $('.event[href="' + dialog.dataset.work + '"]') : null;
    changePhoto(card, false, visible => {
      dialog.close();
      if (visible) card.focus({preventScroll:true});
    });
  }
  document.title = baseTitle;
  const aliases = {'#projects':'works', '#partner':'partners', '#about-detail':'about'};
  const alias = aliases[location.hash];
  if (alias) document.getElementById(alias).scrollIntoView();
}
document.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#work/"]');
  if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const state = {
    openedHere: dialog.open ? history.state?.openedHere : true,
    cardID: dialog.open ? history.state?.cardID : link.classList.contains('event') ? link.hash.slice(6) : null
  };
  if (dialog.open) history.replaceState(state, '', link.hash);
  else history.pushState(state, '', link.hash);
  route(link.classList.contains('next-work') ? 1 : link.classList.contains('back-work') ? -1 : 0);
});
function dismiss() {
  if (dialog.classList.contains('expanded')) return setExpanded(false);
  if (history.state?.openedHere) history.back();
  else {
    history.replaceState(null, '', '#works');
    route();
    $('#works').scrollIntoView({behavior:'instant'});
  }
}
$('.close').onclick = dismiss;
dialog.addEventListener('cancel', e => {e.preventDefault(); dismiss()});
dialog.addEventListener('click', e => {
  if (e.target === dialog) {
    const {left,top,right,bottom} = dialog.getBoundingClientRect();
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) dismiss();
  }
});
$('.copy-link').onclick = async () => {
  const status = $('.copy-link span');
  const url = location.href;
  try {
    await navigator.clipboard.writeText(url);
    if (url !== location.href || !dialog.open) return;
    $('.copy-link').classList.add('copied');
    status.textContent = t('copied');
  } catch {
    window.prompt(t('copyPrompt'), url);
  }
  clearTimeout(resetCopy);
  resetCopy = setTimeout(() => {
    $('.copy-link').classList.remove('copied');
    status.textContent = t('copy');
  }, 2400);
};
setupLanguage();
setupWheelScroll();
if (mediaPage) {
  mast.classList.add('solid');
  import('./media.js');
} else {
  setupWorks();
  setupNavigation();
  setupPartners();
  window.addEventListener('popstate', () => {
    // The list stayed in place behind the dialog. Don't reapply the initial #works
    // position on Back, but keep normal restoration for all other history entries.
    if (dialog.open && !location.hash.startsWith('#work/') && history.scrollRestoration === 'auto') {
      history.scrollRestoration = 'manual';
      requestAnimationFrame(() => { history.scrollRestoration = 'auto'; });
    }
    route();
  });
  route();
}
