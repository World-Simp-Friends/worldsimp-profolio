// Static output is committed so the site also works without a build server.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {runInNewContext} from 'node:vm';
import {parseHTML} from 'linkedom';
import {imageSize} from 'image-size';
import {fetchVideos} from '../js/hygraph.js';

const check = process.argv.includes('--check');
const read = file => readFileSync(file, 'utf8');
const template = read('scripts/home.template');
const descriptions = JSON.parse(read('scripts/descriptions.json'));
const refresh = process.argv.includes('--refresh-videos');
const videos = refresh
  ? (await fetchVideos()).map(({slug, title}) => ({slug, title}))
  : JSON.parse(read('scripts/videos.json'));
if (!videos.length || videos.some(v => !v.title || !/^[a-z0-9-]+$/.test(v.slug)) ||
    new Set(videos.map(v => v.slug)).size !== videos.length) throw Error('Invalid Hygraph snapshot');
if (refresh) emit('scripts/videos.json', JSON.stringify(videos, null, 2) + '\n');
const origin = 'https://worldsimp.com';
const languages = ['vi', 'en', 'ja'];
const brand = 'World Simp & Friends';
const {Node, document: homeTemplate} = parseHTML(template);
const cover = homeTemplate.querySelector('.opening > img')?.getAttribute('src');
if (!cover?.startsWith('/assets/')) throw Error('Missing local homepage banner for og:image');
const paths = new Set();
const linked = new Set(['/']);
const {events, i18n} = runInNewContext(
  [read('js/events.js'), read('js/i18n.js'), '({events, i18n})'].join('\n'),
  {URL, Node, location:{href:origin}}
);
const {t, homePath, permalink} = i18n;
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const json = value => JSON.stringify(value).replaceAll('<','\\u003c');
const dimensions = new Map();
function size(src) {
  if (!dimensions.has(src)) dimensions.set(src, imageSize(readFileSync('.' + src)));
  return dimensions.get(src);
}
function emit(file, content) {
  if (check) {
    if (!existsSync(file) || read(file) !== content) throw Error(`Stale ${file}. Run npm run build.`);
  } else {
    mkdirSync(dirname(file), {recursive:true});
    writeFileSync(file, content);
  }
}

function metadata(work, media = false) {
  const {locale} = i18n;
  const route = lang => work ? permalink(work, lang) : homePath(lang);
  const url = origin + (media ? '/works' : route(locale));
  let title = media ? t('videos') + ' — ' + brand : brand;
  let summary = media ? t('libraryDescription') : t('description');
  if (work) {
    // Preserve the complete event name, shortening only the optional publisher suffix.
    const suffix = work.title.length > 53 ? '' : work.title.length > 37 ? ' — WS&F' : ' — ' + brand;
    title = work.title + suffix;
    summary = descriptions[work.id]?.[locale] ?? i18n.event(work).brief;
  }
  const photo = work?.photo || cover;
  const {width, height} = size(photo);
  const alternate = [...languages, 'x-default'].map(lang =>
    `<link rel="alternate" hreflang="${lang}" href="${origin + route(lang === 'x-default' ? 'vi' : lang)}">`
  ).join('\n  ');
  // A detail URL is assigned by the Pages rewrite. Don't canonicalize it to the listing.
  const urls = media === 'video' ? `<script>
    const mediaURL = 'https://worldsimp.com' + (location.pathname.match(/^\\/video\\/[\\w-]+/)?.[0] || '/works');
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = mediaURL;
    document.head.append(canonical);
    const ogURL = document.createElement('meta');
    ogURL.setAttribute('property', 'og:url');
    ogURL.content = mediaURL;
    document.head.append(ogURL);
  </script>` : `<link rel="canonical" href="${url}">
${media ? '' : '  ' + alternate + '\n'}  <meta property="og:url" content="${url}">`;
  return `<title>${esc(title)}</title>
  <meta name="description" content="${esc(work || media ? summary : brand + ' — ' + summary)}">
  ${urls}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(brand)}">
  <meta property="og:locale" content="${i18n.ogLocale()}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(summary)}">
  <meta property="og:image" content="${origin + photo}">
  <meta property="og:image:width" content="${width}">
  <meta property="og:image:height" content="${height}">
  <meta property="og:image:alt" content="${esc(work?.title || t('cover'))}">
  <meta name="twitter:card" content="summary_large_image">
${media ? '' : '  ' + schema(work, url)}`;
}

function schema(work, url) {
  const site = {'@id':origin + '/#website'};
  const org = {'@id':origin + '/#organization'};
  const page = {
    '@context':'https://schema.org', '@type':work ? 'WebPage' : 'CollectionPage',
    url, name:work?.title || brand, inLanguage:i18n.locale, isPartOf:site, publisher:org
  };
  if (work) {
    page.description = i18n.event(work).brief;
    page.image = origin + work.photo;
    page.breadcrumb = {'@type':'BreadcrumbList', itemListElement:[
      {'@type':'ListItem', position:1, name:brand, item:origin + homePath()},
      {'@type':'ListItem', position:2, name:work.title}
    ]};
    return `<script type="application/ld+json">${json(page)}</script>`;
  }
  const identity = {'@context':'https://schema.org', '@graph':[
    {...org, '@type':'Organization', name:brand, alternateName:'WS&F', url:origin + '/',
      logo:origin + '/assets/imgs/worldsimp.webp', email:'admin@worldsimp.com',
      sameAs:['https://www.facebook.com/worldsimp235']},
    {...site, '@type':'WebSite', name:brand, alternateName:'WS&F', url:origin + '/', publisher:org}
  ]};
  page.mainEntity = {'@type':'ItemList', itemListElement:events.map((event, i) =>
    ({'@type':'ListItem', position:i+1, name:event.title, url:origin + permalink(event)}))};
  return `<script type="application/ld+json">${json(identity)}</script>
  <script type="application/ld+json" id="collection" data-lang="${i18n.locale}">${json(page)}</script>`;
}

function preview(work, width) {
  return work.useOriginal ? work.photo : work.photo.replace('/imgs/', '/previews/' + width + '/');
}

function home(media = false) {
  const {document} = parseHTML(template);
  const $ = selector => document.querySelector(selector);
  document.documentElement.lang = i18n.locale;
  if (media) {
    document.documentElement.classList.add('media-page');
    $('main').className = 'block media-library';
    $('main').innerHTML = `<h1 class="title">${t('videos')}</h1><p>${t('libraryDescription')}</p>`;
    if (media === 'works') {
      const list = document.createElement('ul');
      list.className = 'video-index';
      list.innerHTML = videos.map(({slug,title}) =>
        `<li><a href="/video/${slug}">${esc(title)}</a></li>`).join('\n');
      $('main').append(list);
    }
    for (const link of document.querySelectorAll('.mast a[href^="#"]')) link.href = '/' + link.getAttribute('href');
  } else {
    if (i18n.locale !== 'vi') $('.foot a[data-i18n=videos]').href = '/works?lang=' + i18n.locale;
    const grid = $('#event-list');
    $('#total').textContent = events.length;
    $('.about-frame time').textContent = i18n.date($('.about-frame time').getAttribute('datetime').split('-').reverse().join('.'));
    events.forEach(work => {
      const card = $('#event-card').content.firstElementChild.cloneNode(true);
      card.dataset.work = '#work/' + work.id;
      card.href = permalink(work);
      const image = card.querySelector('img');
      image.src = work.photo;
      if (!work.useOriginal) {
        image.setAttribute('sizes','auto, (max-width:600px) 88vw, (max-width:1000px) 44vw, (max-width:1100px) 29vw, min(27vw, 465px)');
        image.setAttribute('srcset',[480,960].map(w => preview(work, w) + ' ' + w + 'w').join(', '));
      }
      card.querySelector('h3 span').textContent = work.title;
      card.querySelector('.date').textContent = i18n.date(work.date);
      card.querySelector('.type').textContent = t(work.type);
      grid.append('\n        ',card);
    });
    grid.append('\n      ');
    $('#event-card').previousSibling.remove();
    $('#event-card').remove();
  }
  i18n.apply(document);
  $('.locale-code').textContent = i18n.locale.toUpperCase();
  for (const link of document.querySelectorAll('#language-options a')) {
    link.href = media ? '/works?lang=' + link.lang : homePath(link.lang);
    if (link.lang === i18n.locale) {
      link.setAttribute('aria-current','page');
      $('.locale-trigger').setAttribute('aria-label',t('language') + ' · ' + link.lastChild.textContent);
    }
  }
  for (const image of document.querySelectorAll('img[src]:not([width])')) {
    const {width, height} = size(image.getAttribute('src'));
    image.setAttribute('width',width);
    image.setAttribute('height',height);
  }
  return document.toString().replace('<!-- metadata -->', () => metadata(null,media));
}

function detail(work, index) {
  const info = i18n.event(work);
  const {width, height} = size(work.photo);
  const labels = {role:t('role'), attendees:t('attendance'), duration:t('duration')};
  const facts = (work.factOrder || Object.keys(labels)).filter(key => info[key])
    .map(key => `<dt>${esc(labels[key])}</dt><dd>${esc(info[key])}</dd>`).join('');
  const links = work.links.map(([label, href]) =>
    `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(t(label))}<svg aria-hidden="true"><use href="#out"/></svg></a>`).join('\n          ');
  function neighbor(step) {
    const other = events[(index + step + events.length) % events.length];
    return `<a class="${step > 0 ? 'next' : 'back'}-work" href="${permalink(other)}">
        <svg aria-hidden="true"><use href="#arrow"/></svg>
        <img src="${preview(other,480)}" alt="" width="76" height="51" loading="lazy">
        <span>${t(step > 0 ? 'next' : 'previous')}<strong>${esc(other.title)}</strong></span>
      </a>`;
  }
  const langs = languages.map(lang =>
    `<a href="${permalink(work, lang)}" hreflang="${lang}" lang="${lang}"${lang === i18n.locale ? ' aria-current="page"' : ''}>${lang.toUpperCase()}</a>`).join(' ');
  return `<!doctype html>
<html lang="${i18n.locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${metadata(work)}
  <link rel="icon" href="/assets/imgs/favicon/favicon-32x32.png">
  <link rel="stylesheet" href="/assets/fonts/fonts.css">
  ${template.match(/<link rel="stylesheet" href="\/css\/portfolio[^>]+>/)[0]}
</head>
<body class="recap">
  <svg class="symbols" aria-hidden="true">
    ${template.match(/<symbol id="(?:arrow|out)"[^>]*>.*?<\/symbol>/g).join('\n    ')}
  </svg>
  <header class="dialog-head">
    <a href="${homePath()}" aria-label="${esc(t('home'))}"><img src="/assets/imgs/logo-mobile.webp" alt="${esc(brand)}" width="52" height="52"></a>
    <a href="${homePath()}#works" class="work-number" lang="en">${t('works')}<span>${String(index+1).padStart(2,'0')}</span><small>/ ${events.length}</small></a>
    <nav aria-label="${t('language')}">${langs}</nav>
  </header>
  <main class="story">
    <figure>
      <a href="${work.photo}" class="gallery" aria-label="${t('zoom')}">
        <img src="${work.photo}" alt="${esc(work.title)}" width="${width}" height="${height}" fetchpriority="high">
      </a>
      <figcaption class="when"><strong>${info.date}</strong><span>${esc(info.city)}</span></figcaption>
    </figure>
    <div class="brief">
      <p class="format"><span>${esc(info.type)}</span><span>${esc(work.category)}</span></p>
      <h1>${esc(work.title)}</h1>
      <p id="story-copy">${esc(info.brief)}</p>
      <dl class="facts">${facts}</dl>
      <nav class="sources" aria-label="${t('links')}">
          ${links}
      </nav>
    </div>
  </main>
  <nav class="dialog-foot" aria-label="${t('browse')}">
    ${neighbor(-1)}
    ${neighbor(1)}
  </nav>
</body>
</html>
`;
}

function output(path, source) {
  if (paths.has(path)) throw Error('Duplicate path ' + path);
  paths.add(path);
  const {document} = parseHTML(source);
  if (document.querySelectorAll('h1').length !== 1) throw Error('Missing or duplicate H1 on ' + path);
  if (document.querySelector('link[rel=canonical]')?.href !== origin + path) throw Error('Canonical ' + path);
  if (path !== '/works') {
    const lang = document.documentElement.lang;
    if (!languages.includes(lang) || !path.startsWith(homePath(lang))) throw Error('Language ' + path);
    const relative = path.slice(homePath(lang).length);
    for (const code of [...languages, 'x-default']) {
      const expected = origin + homePath(code === 'x-default' ? 'vi' : code) + relative;
      if (document.querySelector('link[hreflang="' + code + '"]')?.href !== expected) throw Error('Alternates ' + path);
    }
    if (!relative && document.querySelectorAll('a.event').length !== events.length) throw Error('Missing event links');
  }
  for (const link of document.querySelectorAll('a[href^="/"]')) {
    const target = new URL(link.href, origin).pathname;
    linked.add(target);
    if (link.classList.contains('event') && !target.startsWith(homePath() + 'events/')) throw Error('Wrong event locale ' + target);
  }
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) JSON.parse(script.textContent);
  for (const image of document.querySelectorAll('img[src]')) {
    if (!image.hasAttribute('alt') || !image.hasAttribute('width') || !image.hasAttribute('height')) throw Error(image.outerHTML);
    for (const src of [image.getAttribute('src'), ...(image.getAttribute('srcset')?.split(', ').map(s => s.split(' ')[0]) || [])]) {
      if (!existsSync('.' + src)) throw Error('Missing ' + src);
    }
  }
  emit(path.slice(1) + (path.endsWith('/') ? 'index.html' : '.html'), source);
}

for (const lang of languages) {
  i18n.select(lang);
  output(homePath(), home());
  events.forEach((work, index) => {
    if (!/^[a-z0-9-]+$/.test(work.id)) throw Error('Invalid event id');
    output(permalink(work), detail(work, index));
  });
}
i18n.select('vi');
output('/works', home('works'));
emit('video.html', home('video'));
for (const {slug} of videos) paths.add('/video/' + slug);
for (const path of paths) if (!linked.has(path)) throw Error('Unlinked page ' + path);
for (const path of linked) if (!paths.has(path) && !path.startsWith('/assets/')) throw Error('Broken link ' + path);
emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...paths].map(path => '  <url><loc>' + origin + path + '</loc></url>').join('\n')}
</urlset>
`);
console.log(`${check ? 'Verified' : 'Built'} ${paths.size - videos.length} static pages, ${videos.length} video URLs and sitemap.xml`);
