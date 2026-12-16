// The former /works and /video/:slug links point to a separate Hygraph collection.
const main = document.querySelector('main');
const [, section, slug] = location.pathname.split('/');
const detail = section === 'video' && slug;
const back = document.createElement('a');
back.className = 'textlink';
back.href = detail ? '/works' : '/#works';
back.dataset.i18n = detail ? 'allVideos' : 'projects';
const content = document.createElement('div');
content.dataset.i18n = 'loading';
main.replaceChildren(back, content);
main.className = 'block media-library';
document.querySelector('link[rel="canonical"]').href = 'https://worldsimp.com' + location.pathname;

function translateMedia() {
  i18n.apply(main);
  const title = content.querySelector('.page__title')?.textContent || i18n.t('videos');
  document.title = title + ' — World Simp & Friends';
  // Relative SVG fragments must still resolve against the current page with <base href="/">.
  document.querySelectorAll('use').forEach(icon => {
    const fragment = icon.getAttribute('href').split('#').pop();
    icon.setAttribute('href', location.pathname + location.search + '#' + fragment);
  });
  for (const link of document.querySelectorAll('a[href^="/"], a[href^="#"]')) {
    const url = new URL(link.href);
    if (url.origin !== location.origin) continue;
    url.searchParams.set('lang', i18n.locale);
    link.setAttribute('href', url.pathname + url.search + url.hash);
  }
}

document.addEventListener('localechange', translateMedia);
translateMedia();
try {
  const page = detail ? await import('./pages/video.js') : await import('./pages/works.js');
  const html = await page.default(slug);
  delete content.dataset.i18n;
  content.innerHTML = html;
} catch {
  content.dataset.i18n = 'loadError';
}
translateMedia();
