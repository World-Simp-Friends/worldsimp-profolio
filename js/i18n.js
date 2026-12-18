// Keep names, event titles and external URLs in their original form.
const i18n = (() => {
  const languages = ['vi', 'en', 'ja'];
  const storageKey = 'worldsimp.language';
  const requested = new URL(location.href).searchParams.get('lang');
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  const path = new URL(location.href).pathname;
  const pathLocale = path.match(/^\/(en|ja)(?:\/|$)/)?.[1];
  const media = /^\/(works|video)(?:\/|$)/.test(path);
  let locale = languages.includes(requested) ? requested :
    pathLocale || (media && languages.includes(saved) ? saved : 'vi');

  const homePath = (lang = locale) => lang === 'vi' ? '/' : '/' + lang + '/';
  const permalink = (work, lang = locale) => homePath(lang) + 'events/' + work.id + '/';
  const ogLocale = () => ({vi:'vi_VN', en:'en_US', ja:'ja_JP'})[locale];

  // Columns follow the order of the language picker. A | marks the italic part of a heading.
  const strings = {
    description: [
      'Đội ngũ tổ chức sự kiện cho cộng đồng fan anime và VTuber tại Việt Nam. Khám phá các buổi offline, fan screening và dự án của WS&F.',
      'Meet the team behind anime and VTuber fan events in Vietnam. Explore our meetups, fan screenings and community projects.',
      'ベトナムを拠点に、アニメやVTuberのファンに向けたイベントを企画・運営するWS&F。オフ会や上映会、コミュニティでの活動をご紹介します。'
    ],
    home: ['World Simp & Friends, trang chủ', 'World Simp & Friends home', 'World Simp & Friends ホーム'],
    menu: ['Menu', 'Menu', 'メニュー'],
    nav: ['Điều hướng chính', 'Main navigation', 'メインナビゲーション'],
    language: ['Ngôn ngữ', 'Language', '言語'],
    about: ['About', 'About', '私たちについて'],
    works: ['Works', 'Works', 'WORKS'],
    network: ['Network', 'Network', 'NETWORK'],
    partners: ['Partners', 'Partners', 'PARTNERS'],
    contact: ['Contact', 'Contact', 'お問い合わせ'],
    tickets: ['Mua vé', 'Ticketing', 'チケット'],
    scroll: ['Cuộn xuống', 'Scroll', 'スクロール'],
    cover: ['Ảnh tập thể tại buổi offline Together, We Simp ở TP.HCM', 'Group photo at Together, We Simp in Ho Chi Minh City', 'ホーチミン市で開催した「Together, We Simp」の集合写真'],
    aboutHeading: ['About |us', 'About |us', 'WS&F|について'],
    networkHeading: ['Our |network', 'Our |network', 'NETWORK'],
    partnersHeading: ['Our |partners', 'Our |partners', 'PARTNERS'],
    intro: [
      'World Simp & Friends là đội ngũ tổ chức sự kiện chuyên nghiệp tại Việt Nam, tập hợp của những con người có niềm đam mê mãnh liệt với văn hoá anime và VTuber.',
      'World Simp & Friends is a team of event professionals based in Vietnam. We share a deep passion for anime and VTuber culture.',
      'World Simp & Friendsは、ベトナムを拠点にイベントの企画・運営を専門とするチームです。メンバーに共通するのは、アニメやVTuber文化への熱い思いです。'
    ],
    approach: [
      'WS&F có trách nhiệm đứng ra tổ chức hoặc hỗ trợ các bạn tổ chức các sự kiện offline hoặc các buổi fan screening. Mỗi cộng đồng đều có bản sắc riêng của mình, và chúng mình sẽ dựa vào những chất liệu rất riêng đó để tinh chỉnh và hoàn thiện cho từng chương trình.',
      'WS&F organises meetups and fan screenings. If you’re planning one, we can help you run it. Every community has its own identity. We draw on what makes yours unique to shape each event, down to the smallest detail.',
      'WS&Fは、オフ会やファン向け上映会を主催するほか、皆さんが主催するイベントの企画・運営もお手伝いしています。それぞれのコミュニティならではの魅力が伝わるよう、プログラムを細部まで練り上げます。'
    ],
    community: [
      'Chúng mình tin rằng ranh giới giữa người tổ chức và người tham dự không nhất thiết phải tồn tại. Mỗi người hâm mộ đến với sự kiện hôm nay có thể trở thành cộng tác viên, MC, hay thậm chí là người đứng ra tổ chức một chương trình tiếp theo. WS&F tin rằng, một cộng đồng thực sự không chỉ được tạo nên bởi những người tham gia, mà còn bởi những người cùng chung tay xây dựng nó.',
      'We believe there’s no need to draw a line between organisers and attendees. A fan in the audience today might join the crew, take the stage as MC or even organise the next event. To us, a community grows through the people who show up and those who work together to build it.',
      '私たちは、主催する側と参加する側の間に線を引く必要はないと考えています。今日、ファンとして足を運んだ人が、次のイベントではスタッフやMCを務めたり、自ら主催したりするかもしれません。イベントに集う人と、力を合わせてその場をつくる人がいてこそ、コミュニティは育つと信じています。'
    ],
    future: [
      'Bên cạnh các dự án cộng đồng, WS&F cũng hướng tới việc hợp tác với các tác giả và họa sĩ Việt Nam để phát triển những nhân vật và câu chuyện của riêng mình.',
      'Alongside our community projects, we aim to work with Vietnamese writers and artists to create original characters and tell stories of our own.',
      'コミュニティでの活動と並行して、ベトナムの作家やイラストレーターとともに、私たち独自のキャラクターや物語を生み出すことも目指しています。'
    ],
    explore: ['Xem sự kiện', 'Explore our work', '活動実績を見る'],
    lobby: ['Bảng chào Yến Hội Ma Nữ ở sảnh rạp', 'Welcome sign for Yến Hội Ma Nữ in the cinema lobby', '映画館のロビーに設置した「Yến Hội Ma Nữ」のウェルカムボード'],
    portrait: ['Ami Nori cosplay Madoka ở sảnh rạp', 'Ami Nori cosplaying Madoka in the cinema lobby', '映画館のロビーでまどかのコスプレをしたAmi Nori'],
    guestMC: ['Guest MC', 'Guest MC', 'ゲストMC'],
    foyer: ['Các bạn fan đến nhận vé và quà ở sảnh', 'Fans collecting tickets and gifts in the lobby', 'ロビーでチケットと特典を受け取るファン'],
    logos: ['Đối tác trên cổng vé', 'Ticketing partners', 'チケットサイトのパートナー'],
    toTop: ['Lên đầu trang', 'Back to top', 'ページ上部へ'],
    filter: ['Lọc sự kiện theo năm', 'Filter events by year', '開催年で絞り込む'],
    all: ['Tất cả', 'All', 'すべて'],
    moreEvents: ['Xem thêm {count} sự kiện', 'Show {count} more events', '残り{count}件を表示'],
    copy: ['Sao chép link', 'Copy link', 'リンクをコピー'],
    copied: ['Đã sao chép', 'Link copied', 'コピーしました'],
    copyPrompt: ['Sao chép đường dẫn sự kiện', 'Copy the event link', 'イベントのリンクをコピーしてください'],
    close: ['Đóng', 'Close', '閉じる'],
    return: ['Trở về thông tin sự kiện', 'Back to event details', 'イベント詳細に戻る'],
    zoom: ['Phóng to ảnh sự kiện', 'Enlarge event photo', '写真を拡大'],
    shrink: ['Thu nhỏ ảnh sự kiện', 'Reduce event photo', '写真を縮小'],
    links: ['Liên kết sự kiện', 'Event links', '関連リンク'],
    browse: ['Chuyển sự kiện', 'Browse events', 'イベントを切り替える'],
    previous: ['Sự kiện trước', 'Previous event', '前のイベント'],
    next: ['Sự kiện tiếp', 'Next event', '次のイベント'],
    role: ['Vai trò WS&F', 'WS&F’s role', '担当内容'],
    attendance: ['Tham dự', 'Attendance', '参加者数'],
    duration: ['Thời lượng', 'Duration', '開催時間'],
    people: [' người', '', '人'],
    hours: [' giờ', ' hours', '時間'],
    libraryDescription: [
      'Khám phá các dự án MV, motion graphics và trailer của World Simp & Friends cùng đội ngũ thực hiện từng dự án.',
      'Browse music videos, motion graphics and trailers by World Simp & Friends, with project details and production credits.',
      'World Simp & Friendsが手がけたMV、モーショングラフィックス、デビュー映像、PVを、作品の紹介や制作クレジットとともにご覧いただけます。'
    ],
    videos: ['Videos', 'Videos', '動画'],
    allVideos: ['← Tất cả video', '← All videos', '← 動画一覧'],
    projects: ['← Dự án của WS&F', '← WS&F projects', '← WS&Fの活動実績'],
    loading: ['Đang tải…', 'Loading…', '読み込み中…'],
    loadError: ['Chưa tải được nội dung. Vui lòng thử lại sau.', 'Could not load this page. Please try again later.', '読み込めませんでした。しばらくしてからもう一度お試しください。'],
    noVideos: ['Chưa có video.', 'No videos yet.', '動画はまだありません。'],
    videoHint: ['Chọn thumbnail để xem chi tiết.', 'Select a thumbnail for details.', 'サムネイルを選択すると詳細をご覧いただけます。'],
    missing: ['Không tìm thấy video.', 'Video not found.', '動画が見つかりません。'],
    noMedia: ['Chưa có nội dung.', 'Media unavailable.', 'メディアがありません。'],
    noTitle: ['Chưa có tiêu đề', 'Untitled', 'タイトル未設定'],
    noArtist: ['Chưa rõ nghệ sĩ', 'Unknown artist', 'アーティスト不明'],
    pending: ['Đang cập nhật…', 'Coming soon…', '準備中…'],
    videoAbout: ['About', 'About', '作品紹介'],
    credit: ['Credits', 'Credits', 'クレジット'],
    player: ['Trình phát YouTube', 'YouTube video player', 'YouTube 動画プレーヤー'],
    'Motion Graphics': ['Motion Graphics', 'Motion graphics', 'モーショングラフィックス'],
    'MusicVideos//MVs': ['Music Video / MV', 'Music videos', 'MV'],
    'Graphics Design': ['Graphic Design', 'Graphic design', 'グラフィックデザイン'],
    'Debut//Trailer': ['Debut / Trailer', 'Debuts and trailers', 'デビュー映像・PV']
  };

  // Labels shared by events, keyed by their source value in events.js.
  const labels = {
    'Fan screening': ['Fan screening', 'Fan screening', 'ファン向け上映会'],
    'Fan meeting': ['Fan meeting', 'Fan meeting', 'オフ会'],
    'Fan project': ['Fan project', 'Fan project', 'ファン企画'],
    Festival: ['Festival', 'Festival', 'フェス'],
    'Hà Nội & TP.HCM': ['Hà Nội & TP.HCM', 'Hanoi & Ho Chi Minh City', 'ハノイ・ホーチミン市'],
    'Hà Nội': ['Hà Nội', 'Hanoi', 'ハノイ'],
    'TP.HCM': ['TP.HCM', 'Ho Chi Minh City', 'ホーチミン市'],
    'Đà Nẵng': ['Đà Nẵng', 'Da Nang', 'ダナン'],
    'Thông báo': ['Thông báo', 'Announcement', '開催告知'],
    'Ảnh TP.HCM': ['Ảnh TP.HCM', 'HCMC photos', 'ホーチミン市の写真'],
    'Ảnh Hà Nội': ['Ảnh Hà Nội', 'Hanoi photos', 'ハノイの写真'],
    'Recap TP.HCM': ['Recap TP.HCM', 'HCMC recap', 'ホーチミン市レポート'],
    'Website sự kiện': ['Website sự kiện', 'Event site', '特設サイト'],
    'Thông tin Hà Nội': ['Thông tin Hà Nội', 'Hanoi details', 'ハノイの詳細'],
    'Đồng tổ chức': ['Đồng tổ chức', 'Co-organiser', '共催団体'],
    'Thông tin bộ quà': ['Quà tặng sự kiện', 'Gift details', '来場者特典'],
    'Suất TP.HCM': ['Suất TP.HCM', 'HCMC screening', 'ホーチミン市上映会'],
    'Suất Hà Nội': ['Suất Hà Nội', 'Hanoi screening', 'ハノイ上映会'],
    'Album Facebook': ['Facebook Album', 'Facebook album', 'Facebookアルバム'],
    'Bài đăng trên X': ['Bài đăng trên X', 'Post on X', 'Xの投稿'],
    'Bài tổng kết': ['Recap', 'Event recap', '開催レポート'],
    'Cộng đồng': ['Cộng đồng', 'Community', 'コミュニティ'],
    'Thông tin sự kiện': ['Thông tin sự kiện', 'Event details', 'イベント詳細'],
    'Bài đăng 1': ['Bài đăng 1', 'Post 1', '投稿 1'],
    'Bài đăng 2': ['Bài đăng 2', 'Post 2', '投稿 2'],
    'Album 1': ['Album 1', 'Album 1', 'アルバム 1'],
    'Album 2': ['Album 2', 'Album 2', 'アルバム 2'],
    'Video tổng kết': ['Recap Video', 'Recap video', 'アフタームービー']
  };

  // Vietnamese copy stays with the source record. Translations follow the permanent event ID.
  const projects = {
    'yen-hoi-ma-nu': {
      en: ['WS&F and Madoka Magica VN Fanpage hosted two screenings of Walpurgisnacht: Rising at Lotte Cinema Gò Vấp and BHD Star Phạm Ngọc Thạch. From the invitation on a simulated phone screen to the gifts handed out at the cinema, every detail drew on the world of Madoka Magica.', 'Co-organising, print design and website'],
      ja: ['WS&FとMadoka Magica VN Fanpageは、ロッテシネマ・ゴーバップとBHD Star ファムゴックタックで『ワルプルギスの廻天』の上映会を開催しました。スマートフォンの画面を模した招待状から当日の来場者特典まで、『魔法少女まどか☆マギカ』の世界観を取り入れました。', '共同開催・配布物のデザイン・ウェブサイト制作']
    },
    'its-mygo-part-2': {
      en: ['BanG Dream! fans gathered at Lotte Cinema Gò Vấp and Lotte Cinema West Lake for the second part of It’s MyGO!!!!! WS&F worked with Stellar Steps so fans could reserve their gifts in advance and pick them up at the cinema.', 'Co-organising and gift reservations'],
      ja: ['「バンドリ！」のファンがロッテシネマ・ゴーバップとロッテシネマ・ウエストレイクに集まり、劇場版『It’s MyGO!!!!!』後編を鑑賞しました。WS&FはStellar Stepsと協力し、来場者特典の事前予約と会場での受け渡しをサポートしました。', '運営協力、来場者特典の予約受付']
    },
    'thap-nien-hen-uoc': {
      en: ['Ten years after the first episode aired, Assassination Classroom fans reunited at Lotte Gò Vấp and Lotte West Lake. This was the first time WS&F had worked with a fan community, a rights holder and a cinema chain to combine a meetup with a screening.', 'Co-organising with the Assassination Classroom fan community'],
      ja: ['第1話の放送から10年。『暗殺教室』のファンがロッテシネマ・ゴーバップとウエストレイクに集まりました。WS&Fにとって、ファンコミュニティ、権利元、映画館と協力して交流会と上映会を同時に開催する初めての機会でした。', '『暗殺教室』ファンコミュニティとの共同運営']
    },
    'ollie-shiori': {
      en: ['Fans raised funds and made printed artwork for Color Fiesta 16 · Bản Sắc to welcome Kureiji Ollie and Shiori Novella on their first visit to Vietnam.', 'Fundraising and running the fan project'],
      ja: ['Color Fiesta 16 · Bản Sắcで、初めてベトナムを訪れるクレイジー・オリーとシオリ・ノヴェラを迎えるため、ファンが資金を募り、歓迎の気持ちを込めた配布物を制作しました。', '資金募集とファン企画の運営']
    },
    'drivin-into-dreams': {
      en: ['More than 190 Hololive fans spent the day at Biblio Book Cafe in Hanoi. The programme ran from morning to evening, with activities organised by members of the community.', 'Event production and ticketing'],
      ja: ['ハノイのBiblio Book Cafeで、190人を超えるホロライブファンが再会しました。朝から夜まで、コミュニティのメンバーが企画したさまざまな交流プログラムを楽しみました。', '企画運営とチケット販売']
    },
    'bang-dream-and-chill': {
      en: ['Stellar Steps celebrated ten years of BanG Dream! with a meetup at the Judicial Academy. Fans could choose their ticket tier and seats in advance. WS&F provided the ticketing system and helped with logistics.', 'Ticketing and logistics for Stellar Steps'],
      ja: ['「バンドリ！」の10周年を記念して、Stellar Stepsが司法学院でオフ会を開催しました。参加者は事前にチケットの種類と座席を選択でき、WS&Fはチケット販売システムと会場運営をサポートしました。', 'Stellar Stepsへのチケット販売システムの提供と運営支援']
    },
    'fantasia-2025': {
      en: ['During Fantasia Cosplay Festival in Hanoi, WS&F hosted a meetup where Hololive fans could get to know each other and take photos together at the festival.', 'Organising the fan meetup at Fantasia'],
      ja: ['ハノイのFantasia Cosplay Festivalで、WS&Fはホロライブファンのためのオフ会を開催しました。参加者は会場で交流し、一緒に記念写真を撮りました。', 'Fantasiaでのファン交流会の企画運営']
    },
    'together-we-simp': {
      en: ['More than 130 Hololive fans in Ho Chi Minh City spent a full day together at Together, We Simp. WS&F organised the meetup and handled ticketing.', 'Event production and ticketing'],
      ja: ['ホーチミン市で開催した「Together, We Simp」には、130人を超えるホロライブファンが参加しました。丸一日の交流会の企画運営とチケット販売をWS&Fが担当しました。', '企画運営とチケット販売']
    },
    'stellar-drift': {
      en: ['Over three days at Hobby Horizon 2025 in Ho Chi Minh City, WS&F helped run activities for the Hololive community with guests Jimmy and TaoTan.', 'Co-organising activities at Hobby Horizon'],
      ja: ['ホーチミン市で3日間にわたり開催されたHobby Horizon 2025で、WS&FはゲストのJimmy、TaoTanとともにホロライブファン向けの企画に参加しました。', 'Hobby Horizonでの企画運営協力']
    },
    'reunion-2024': {
      en: ['For the first time, WS&F brought fans in Hanoi and Ho Chi Minh City together for a shared year-end celebration. More than 300 Hololive fans took part across the two venues.', 'Coordinating the programme across both cities'],
      ja: ['WS&Fとして初めてハノイとホーチミン市の2会場をつないで、年末の交流イベントを開催しました。両会場で合わせて300人以上のホロライブファンが参加しました。', '2都市のプログラム進行と運営調整']
    },
    'escape-velocity': {
      en: ['At Hobby Horizon 2024 in Ho Chi Minh City, WS&F and members of the Hololive community set up a meeting spot for fans among the festival exhibits.', 'Co-organising activities at Hobby Horizon'],
      ja: ['ホーチミン市のHobby Horizon 2024で、WS&Fはホロライブのファンコミュニティと一緒に、展示会場の中にファン同士が集まれる場所をつくりました。', 'Hobby Horizonでの企画運営協力']
    },
    'offline-hcm-2024': {
      en: ['After our first meetup in 2023, WS&F returned to Ho Chi Minh City for a gathering of more than 160 Hololive fans.', 'Organising the Ho Chi Minh City meetup'],
      ja: ['2023年に初めてオフ会を開いたホーチミン市で、WS&Fが再びホロライブファンの交流会を開催。今回は160人を超えるファンが集まりました。', 'ホーチミン市でのオフ会の企画運営']
    },
    'offline-da-nang-2024': {
      en: ['In the summer of 2024, 70 fans gathered in Da Nang as WS&F brought its meetup series to central Vietnam.', 'Organising the Da Nang meetup'],
      ja: ['2024年の夏、ダナンに70人のファンが集まりました。この回をきっかけに、WS&Fのオフ会はベトナム中部にも広がりました。', 'ダナンでのオフ会の企画運営']
    },
    'offline-ha-noi-2023': {
      en: ['WS&F held its first Hololive meetup in Hanoi on Christmas Eve 2023. More than 150 fans joined us for the first of many events in the capital.', 'Organising the Hanoi meetup'],
      ja: ['2023年のクリスマスイブ、WS&Fはハノイで初のホロライブファンのオフ会を開きました。150人を超えるファンが参加し、首都での活動がここから始まりました。', 'ハノイでのオフ会の企画運営']
    },
    'offline-hcm-2023': {
      en: ['More than 150 Hololive fans came to WS&F’s first meetup in Ho Chi Minh City. The group went on to organise events in Hanoi and Da Nang.', 'Organising the Ho Chi Minh City meetup'],
      ja: ['ホーチミン市で開いたWS&F初のオフ会には、150人を超えるホロライブファンが集まりました。この出会いをきっかけに、ハノイやダナンでもイベントを開催するようになりました。', 'ホーチミン市でのオフ会の企画運営']
    }
  };

  function t(key, language = locale) {
    return (strings[key] ?? labels[key])?.[languages.indexOf(language)] ?? key;
  }
  function date(value) {
    if (locale === 'vi') return value;
    const [days, month, year] = value.split('.');
    const range = days.split('–').map(Number);
    if (locale === 'ja') return year + '年' + Number(month) + '月' + range.join('〜') + '日';
    const mon = new Intl.DateTimeFormat('en-GB', {month:'short'}).format(new Date(year, month - 1, 1));
    return range.join('–') + ' ' + mon + ' ' + year;
  }
  function event(work) {
    const [brief, role] = projects[work.id]?.[locale] ?? [work.brief, work.role];
    return {
      brief, role, city:t(work.city), type:t(work.type), date:date(work.date),
      attendees:work.attendees && (locale === 'ja' ? work.attendees.replace('+', '人以上').replace(/^(\d+)$/, '$1人') : work.attendees + t('people')),
      duration:work.duration && parseInt(work.duration, 10) + t('hours')
    };
  }
  function apply(root = document) {
    for (const el of root.querySelectorAll('[data-i18n]')) {
      const key = el.getAttribute('data-i18n');
      const [label, accent] = t(key).split('|');
      if (['works','network','partners','networkHeading','partnersHeading'].includes(key)) {
        el.lang = 'en';
      } else if (['about','contact','aboutHeading','credit','videos','videoAbout','guestMC',
        'Motion Graphics','MusicVideos//MVs','Graphics Design','Debut//Trailer'].includes(key)) {
        el.lang = locale === 'vi' ? 'en' : locale;
      }
      if (!el.childElementCount) {
        el.textContent = label;
        continue;
      }
      const first = el.firstChild;
      if (first?.nodeType === Node.TEXT_NODE) first.data = label;
      else el.prepend(document.createTextNode(label));
      const em = el.querySelector(':scope > em');
      if (em) {
        em.hidden = !accent;
        em.textContent = accent || '';
      }
    }
    for (const attr of ['aria-label', 'alt', 'title']) {
      for (const el of root.querySelectorAll('[data-' + attr + ']')) {
        el.setAttribute(attr, t(el.getAttribute('data-' + attr)));
      }
    }
  }
  function select(code) {
    if (!languages.includes(code)) return;
    locale = code;
    try { localStorage.setItem(storageKey, code); } catch {}
  }
  return {t, date, event, apply, select, homePath, permalink, ogLocale, get locale() {return locale;}};
})();
