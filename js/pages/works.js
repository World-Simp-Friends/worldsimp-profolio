import { fetchVideos } from "../hygraph.js";

export default async function () {
  const videos = await fetchVideos();

  const renderVideos = (videoArray) =>
    videoArray.length === 0
      ? `<p class="no-videos" data-i18n="noVideos" style="font-size:2.4rem">There is nothing here!</p>`
      : videoArray
          .map(
            (video) => `
      <article class="work">
        <div class="work__wrapper">
          <p class="work__class">${video.category.visibility}</p>
          <p class="work__genre" data-i18n="${video.category.name.replaceAll('"', '&quot;')}"></p>
        </div>
        <a href="/video/${video.slug}${i18n.locale === 'vi' ? '' : '?lang=' + i18n.locale}" data-route="video" data-slug="${video.slug}" class="work__link">
          <div class="work__link__wrapper">
            <img loading="lazy" width="640" height="360" src="${video.thumbnail.url}" alt="" class="work__link__image">
            <div class="work__link__title">
                <h2>${video.title}</h2>
            </div>
          </div>
        </a>
      </article>
    `).join("");

  const html = `
    <section class="works">
      <h1 class="title" data-i18n="videos">WORKS</h1>
      <p class="desc" data-i18n="videoHint">Click on the thumbnail for more details</p>

      <div class="works__genre">
        <div class="works__genre__button">
          <button data-i18n="all" data-category="all" class="active">All</button>
        </div>
        <div class="works__genre__button">
          <button data-i18n="Motion Graphics" data-category="Motion Graphics">Motion Graphics</button>
        </div>
        <div class="works__genre__button">
          <button data-i18n="MusicVideos//MVs" data-category="MusicVideos//MVs">MusicVideos//MVs</button>
        </div>
        <div class="works__genre__button">
          <button data-i18n="Graphics Design" data-category="Graphics Design">Graphics Design</button>
        </div>
        <div class="works__genre__button">
          <button data-i18n="Debut//Trailer" data-category="Debut//Trailer">Debut//Trailer</button>
        </div>
      </div>

      <div class="works__wrapper" style="margin-top: 20px;">
        ${renderVideos(videos)}
      </div>
    </section>
  `;

  setTimeout(() => {
    const buttons = document.querySelectorAll(".works__genre__button button");
    const wrapper = document.querySelector(".works__wrapper");


    const updateWrapper = (videoList) => {
      wrapper.innerHTML = renderVideos(videoList);
      i18n.apply(wrapper);
    };

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
    
        buttons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");

        const category = button.dataset.category.toLowerCase();

    
        if (category === "all") {
          updateWrapper(videos);
        } else {
      
          const filteredVideos = videos.filter(
            (video) =>
              video.category.name &&
              video.category.name.toLowerCase() === category
          );
          updateWrapper(filteredVideos);
        }
      });
    });
  }, 0);

  return html;
}