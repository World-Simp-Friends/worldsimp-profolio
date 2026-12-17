// The former /works and /video/:slug links point to a separate Hygraph collection.
const main = document.querySelector('main');
const [, section, slug] = location.pathname.split('/');
const detail = section === 'video' && slug;
const back = document.createElement('a');
back.className = 'textlink';
back.dataset.i18n = detail ? 'allVideos' : 'projects';
const content = document.createElement('div');
content.dataset.i18n = 'loading';
const fallback = main.querySelector('.video-index');
main.replaceChildren(back, content);

function translateMedia() {
  i18n.apply(main);
  const title = content.querySelector('h1')?.textContent || i18n.t('videos');
  document.title = title + ' — World Simp & Friends';
  const desc = content.querySelector('.page__desc__html p:not([data-i18n])')?.textContent ||
    (detail ? title + ' — ' : '') + i18n.t('libraryDescription');
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[name="description"]').content = desc;
  document.querySelector('meta[property="og:description"]').content = desc;
  for (const option of document.querySelectorAll('#language-options a')) {
    option.href = location.pathname + '?lang=' + option.lang;
  }
  for (const link of document.querySelectorAll('.brand, #navigation a')) {
    link.href = i18n.homePath() + link.hash;
  }
  const query = i18n.locale === 'vi' ? '' : '?lang=' + i18n.locale;
  back.href = detail ? '/works' + query : i18n.homePath() + '#works';
  for (const link of content.querySelectorAll('.work__link')) {
    link.setAttribute('href', link.pathname + query);
  }
}

document.addEventListener('localechange', translateMedia);
translateMedia();
try {
  const page = detail ? await import('./pages/video.js') : await import('./pages/works.js');
  const html = await page.default(slug);
  delete content.dataset.i18n;
  content.innerHTML = html;
  if (content.querySelector('.video-not-found')) {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.append(robots);
  }
} catch {
  content.dataset.i18n = 'loadError';
  if (fallback) main.append(fallback);
}
translateMedia();
