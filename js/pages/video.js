import { fetchVideos } from '../hygraph.js';

export default async function renderVideo(slug) {
    const videos = await fetchVideos();
    const video = videos.find(v => v.slug === slug);

    if (!video) {
        return `
        <div class="video-not-found">
            <h1 class="title" data-i18n="missing">Video not found...</h1>
        </div>`;
    }

    
    if (video.thumbnail?.url) {
        const image = name => document.querySelector('meta[property="og:image' + name + '"]');
        image('').content = video.thumbnail.url;
        image(':alt').content = video.title;
        image(':width').content = '640';
        image(':height').content = '360';
    }

    function isGraphAssetImage(url) {
        return typeof url === "string" && url.includes("graphassets.com");
    }

    let mediaContent;

    if (video.linkEmbed) {
        if (isGraphAssetImage(video.linkEmbed)) {
            mediaContent = `<img src="${video.linkEmbed}" alt="${video.title}" width="100%" height="100%" />`;
        } else {
            mediaContent = `
                <iframe width="640" height="360" src="${video.linkEmbed}" 
                        data-title="player" title="YouTube video player" frameborder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; 
                               gyroscope; picture-in-picture; web-share"
                        referrerpolicy="strict-origin-when-cross-origin" allowfullscreen>
                </iframe>`;
        }
    } else if (video.imageEmbed) {
        if (Array.isArray(video.imageEmbed) && video.imageEmbed.length > 0) {
            
            mediaContent = video.imageEmbed.map(img => `
                <div class="page__imageEmbed">
                    <img src="${img.url}" alt="${video.title}" width="100%" height="100%" />
                </div>
            `).join('');
        } else if (video.imageEmbed.url) {
            mediaContent = `<img src="${video.imageEmbed.url}" alt="${video.title}" width="100%" height="100%" />`;
        } else {
            mediaContent = `<p data-i18n="noMedia">Media unavailable</p>`;
        }
    } else {
        mediaContent = `<p data-i18n="noMedia">Media unavailable</p>`;
    }

    return `
        <div class="wrapper">
            <div class="page">
                <div>
                    <h1 class="page__title" ${video.title ? '' : 'data-i18n="noTitle"'}>${video.title || "No title"}</h1>
                </div>
                <div class="page__heading">
                    <p class="page__artist" ${video.nameArtist ? '' : 'data-i18n="noArtist"'}>${video.nameArtist || "Unknown artist"}</p>
                </div>
                <div class="page__wrapper">
                    <div class="page__youtube">
                        ${mediaContent}
                    </div>
                </div>

                <div class="page__about">
                    <div class="page__credit">
                        <h2 class="page__credit__title" data-i18n="credit">CREDIT</h2>
                        <div class="page__credit__html">
                        ${
                            video.descCredit ? video.descCredit
                              .split(/\r?\n+/)
                              .filter(line => line.trim() !== '')
                              .map(line => `<p>${line.trim()}</p>`)
                              .join('') : '<p data-i18n="pending"></p>'
                        }
                        </div>
                    </div>

                    <div class="page__desc">
                        <h2 class="page__desc__title" data-i18n="videoAbout">ABOUT</h2>
                        <div class="page__desc__html">
                        ${
                            video.descAbout ? video.descAbout
                              .split(/\r?\n+/)
                              .filter(line => line.trim() !== '')
                              .map(line => `<p>${line.trim()}</p>`)
                              .join('') : '<p data-i18n="pending"></p>'
                        }
                        </div>
                    </div>
                </div>

                <div class="page__review">
                ${(video.imagePreview && video.imagePreview.length > 0) ? 
                    video.imagePreview.map(img => `
                        <div class="page__review__img">
                            <img src="${img.url}" alt="${video.title}" />
                        </div>
                    `).join('')
                  : `<div class="page__review__img"></div>`}
                </div>
            </div>
        </div>
    `;
}