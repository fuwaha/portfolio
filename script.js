// ============================================================
// ページ内ナビ(PROFILE / WORKS)
// 1ページにまとめていて、ボタンを押すとその場所までスクロールする。
// 今見ている場所のボタンに ▶ カーソルが付く。
// 「.../#works」のリンクを渡せば制作ゲームの位置から開ける。
// ============================================================

function scrollToSection(name, smooth = true) {
  const section = document.getElementById(name);
  if (!section) return;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  section.scrollIntoView({ behavior: smooth && !reduceMotion ? "smooth" : "auto", block: "start" });
  history.replaceState(null, "", "#" + name);
}

function setActiveNav(name) {
  document.querySelectorAll(".tab").forEach((tab) => {
    const active = tab.dataset.tab === name;
    tab.classList.toggle("is-active", active);
    if (active) tab.setAttribute("aria-current", "true");
    else tab.removeAttribute("aria-current");
  });
}

function setupNav() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => scrollToSection(tab.dataset.tab));
  });

  // 画面の上のほうにあるセクションのボタンを光らせる
  const sections = Array.from(document.querySelectorAll(".tab-panel"));
  const update = () => {
    const line = window.innerHeight * 0.3;
    let current = sections[0];
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s; });
    // いちばん下までスクロールしたら最後のセクション
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1];
    }
    if (current) setActiveNav(current.id);
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();

}

// ============================================================
// 制作物一覧の表示(works.js の WORKS / WEBAPPS から作る)
// 一覧はアイコンで横に並べて、クリックすると下に詳細カードが出る
// ============================================================

function createElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

// YouTube の URL から埋め込み用の ID を取り出す(YouTube じゃなければ null)
function getYouTubeId(url) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

// 動画: YouTube なら埋め込み、それ以外は動画ファイルとして再生
function createVideo(url) {
  if (!url) return null;
  const wrap = createElement("div", "work-video");
  const id = getYouTubeId(url);

  if (id) {
    const iframe = createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/${id}`;
    iframe.title = "プレイ動画";
    iframe.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    wrap.appendChild(iframe);
  } else {
    const video = createElement("video");
    video.src = url;
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;
    wrap.appendChild(video);
  }
  return wrap;
}

// 詳細カードの中身
function createWorkCard(work) {
  const card = createElement("article", "work-card");

  // サムネは一覧のカセットに出ているので、詳細カードには出さない
  const body = createElement("div", "work-body");
  const title = createElement("h2", "work-title", work.title);
  title.id = "work-detail-title";
  body.appendChild(title);

  // ジャンル・期間・人数
  const meta = [work.genre, work.period, work.team].filter(Boolean).join(" / ");
  if (meta) body.appendChild(createElement("p", "work-meta", meta));

  // 使用ツール
  if (work.tools && work.tools.length) {
    const tags = createElement("ul", "work-tags");
    work.tools.forEach((t) => tags.appendChild(createElement("li", "work-tag", t)));
    body.appendChild(tags);
  }

  if (work.summary) body.appendChild(createElement("p", "work-summary", work.summary));

  // こだわりポイント
  if (work.points && work.points.length) {
    const list = createElement("ul", "work-points");
    work.points.forEach((p) => list.appendChild(createElement("li", "", p)));
    body.appendChild(list);
  }

  // 動画と画像は横に並べる(片方しかないときは横いっぱい)
  const mediaRow = createElement("div", "work-media-row");
  const updateMediaRow = () => {
    mediaRow.classList.toggle("is-single", mediaRow.children.length < 2);
    if (mediaRow.children.length === 0) mediaRow.remove();
  };

  // 動画
  const video = createVideo(work.video);
  if (video) {
    const section = createElement("div", "work-media");
    section.appendChild(createElement("h3", "work-media-title", "動画"));
    section.appendChild(video);
    // 動画ファイルがまだ置かれていないときは、見出しごと消す
    const player = video.querySelector("video");
    if (player) player.addEventListener("error", () => { section.remove(); updateMediaRow(); });
    mediaRow.appendChild(section);
  }

  // 画像
  if (work.images && work.images.length) {
    const imageSection = createElement("div", "work-media");
    imageSection.appendChild(createElement("h3", "work-media-title", "画像"));
    const gallery = createElement("div", "work-gallery");
    work.images.forEach((src) => {
      const a = createElement("a", "work-gallery-item");
      a.href = src;
      a.setAttribute("aria-label", "画像を拡大して見る");
      const img = createElement("img");
      img.src = src;
      img.alt = `${work.title || ""} の画像`;
      img.loading = "lazy";
      // まだ置かれていない画像は出さない(並びの数も数え直す)
      img.onerror = () => {
        a.remove();
        updateGalleryColumns(gallery);
        if (!gallery.children.length) { imageSection.remove(); updateMediaRow(); }
      };
      a.appendChild(img);
      // クリックで拡大表示(新しいタブでは開かない)
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const items = Array.from(gallery.querySelectorAll(".work-gallery-item img"));
        openLightbox(items.map((i) => ({ src: i.src, alt: i.alt })), items.indexOf(img));
      });
      gallery.appendChild(a);
    });
    updateGalleryColumns(gallery);
    imageSection.appendChild(gallery);
    mediaRow.appendChild(imageSection);
  }

  if (mediaRow.children.length) {
    updateMediaRow();
    body.appendChild(mediaRow);
  }

  // リンク
  if (work.links && work.links.length) {
    const links = createElement("div", "work-links");
    work.links.forEach((link) => {
      const a = createElement("a", "work-link", link.label);
      a.href = link.url;
      a.target = "_blank";
      a.rel = "noopener";
      links.appendChild(a);
    });
    body.appendChild(links);
  }

  card.appendChild(body);
  return card;
}

// ============================================================
// 作品の画像: 枚数に応じて小さく並べて、クリックで拡大表示(ライトボックス)
// ============================================================

// 1枚なら大きめ、増えるほど1枚を小さくする(列の数を枚数で決める)
function updateGalleryColumns(gallery) {
  const count = gallery.querySelectorAll(".work-gallery-item").length;
  const cols = count <= 1 ? 1 : count <= 4 ? count : count <= 8 ? 4 : 5;
  gallery.style.setProperty("--cols", cols);
  gallery.dataset.count = count;
}

let lightbox = null;

function openLightbox(images, start) {
  if (!images.length) return;
  if (!lightbox) lightbox = createLightbox();
  lightbox.images = images;
  lightbox.show(Math.max(0, start));
}

function createLightbox() {
  const dialog = createElement("dialog", "lightbox");
  dialog.setAttribute("aria-label", "画像の拡大表示");
  const img = createElement("img", "lightbox-image");
  const close = createElement("button", "lightbox-close", "×");
  close.type = "button";
  close.setAttribute("aria-label", "閉じる");
  const prev = createElement("button", "lightbox-nav lightbox-prev", "◀");
  prev.type = "button";
  prev.setAttribute("aria-label", "前の画像");
  const next = createElement("button", "lightbox-nav lightbox-next", "▶");
  next.type = "button";
  next.setAttribute("aria-label", "次の画像");
  const counter = createElement("p", "lightbox-counter");
  dialog.append(img, close, prev, next, counter);
  document.body.appendChild(dialog);

  const box = { images: [], index: 0 };

  const render = () => {
    const item = box.images[box.index];
    img.src = item.src;
    img.alt = item.alt;
    const many = box.images.length > 1;
    prev.hidden = !many;
    next.hidden = !many;
    counter.hidden = !many;
    counter.textContent = `${box.index + 1} / ${box.images.length}`;
    // 切り替えたときにふわっと
    img.classList.remove("is-changing");
    void img.offsetWidth;
    img.classList.add("is-changing");
  };

  const move = (dir) => {
    box.index = (box.index + dir + box.images.length) % box.images.length;
    render();
  };

  box.show = (index) => {
    box.index = index;
    render();
    if (!dialog.open) dialog.showModal();
  };

  close.addEventListener("click", () => dialog.close());
  prev.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  // 画像の外(暗いところ)をクリックしたら閉じる
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  // ← → キーで前後の画像
  dialog.addEventListener("keydown", (e) => {
    if (box.images.length < 2) return;
    if (e.key === "ArrowLeft") move(-1);
    if (e.key === "ArrowRight") move(1);
  });
  // 閉じたら画像を外す(次に開いたとき前の画像が一瞬見えないように)
  dialog.addEventListener("close", () => img.removeAttribute("src"));

  return box;
}

// 一覧に並べるアイコン(サムネ+タイトル)。クリックで下に詳細カードを開く(もう一度押すと閉じる)
function createWorkTile(work) {
  const tile = createElement("button", "work-tile");
  tile.type = "button";
  tile.setAttribute("aria-expanded", "false");
  tile.setAttribute("aria-controls", "work-detail");

  const thumb = createElement("div", "work-tile-thumb");
  // 画像がないときに出す文字(タイトルの1文字目)
  const placeholder = createElement("span", "work-tile-placeholder", (work.title || "?").slice(0, 1));
  thumb.appendChild(placeholder);
  if (work.thumbnail) {
    const img = createElement("img", "work-thumb");
    img.src = work.thumbnail;
    img.alt = "";
    img.loading = "lazy";
    img.onerror = () => img.remove();
    thumb.appendChild(img);
  }
  // カセットのラベル(シール): サムネ＋タイトル
  const label = createElement("span", "cart-label");
  label.appendChild(thumb);
  label.appendChild(createElement("span", "work-tile-title", work.title));
  tile.appendChild(label);

  // ラベルの下(カセット本体): ジャンルと人数・期間
  const info = createElement("span", "work-tile-info");
  if (work.genre) info.appendChild(createElement("span", "work-tile-genre", work.genre));
  // 人数・期間のバッジ(例: 個人制作・約4か月)。開かなくても規模がわかるように
  const scale = [work.team, work.period].filter(Boolean).join("・");
  if (scale) info.appendChild(createElement("span", "work-tile-badge", scale));
  tile.appendChild(info);

  tile.addEventListener("click", () => {
    if (selectedWork === work) closeWorkDetail();
    else showWorkDetail(work, tile);
  });
  return tile;
}

// ============================================================
// WORKS 欄: 種類(ゲーム / Webアプリ)をドロップダウンで切り替えて、
// 作品は横スクロールで並べる。クリックすると一覧のすぐ下に詳細カードが出る。
// ============================================================

const WORK_KINDS = {
  games: () => (typeof WORKS === "undefined" ? [] : WORKS),
  webapps: () => (typeof WEBAPPS === "undefined" ? [] : WEBAPPS),
};

let currentKind = "games";
let selectedWork = null;

const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// 左右ボタンの押せる/押せないと、右はしのフェード(続きがあるよ表示)を更新
function updateWorksNav() {
  const list = document.getElementById("works-list");
  const prev = document.getElementById("works-prev");
  const next = document.getElementById("works-next");
  if (!list) return;
  const max = list.scrollWidth - list.clientWidth;
  if (prev) prev.disabled = list.scrollLeft <= 2;
  if (next) next.disabled = list.scrollLeft >= max - 2;
  list.classList.toggle("has-more", list.scrollLeft < max - 2);
}

const DETAIL_ANIM_MS = 400; // 詳細カードが開く/閉じる時間(style.css の .work-detail と合わせる)
let detailTimer = null;

function getDetailParts() {
  const detail = document.getElementById("work-detail");
  const inner = detail ? detail.querySelector(".work-detail-inner") : null;
  return { detail, inner };
}

function clearSelectedTiles() {
  document.querySelectorAll(".work-tile.is-selected").forEach((t) => {
    t.classList.remove("is-selected");
    t.setAttribute("aria-expanded", "false");
  });
}

// 詳細カードを閉じる(高さが縮んでいくアニメーション)
function closeWorkDetail() {
  const { detail, inner } = getDetailParts();
  clearSelectedTiles();
  selectedWork = null;
  if (!detail || !inner) return;
  clearTimeout(detailTimer);
  inner.style.height = ""; // 切り替え途中で閉じたとき用
  inner.querySelectorAll(".is-leaving").forEach((n) => n.remove());
  detail.classList.remove("is-open");
  detail.inert = true;
  // 閉じ終わったら中身を消す(動画が裏で流れ続けないように)
  const clear = () => { if (!detail.classList.contains("is-open")) inner.innerHTML = ""; };
  if (prefersReducedMotion()) clear();
  else detailTimer = setTimeout(clear, DETAIL_ANIM_MS);
}

// 一覧のすぐ下に詳細カードを開く。別の作品が開いていたら、いったん閉じてから開き直す
function showWorkDetail(work, tile) {
  const { detail, inner } = getDetailParts();
  if (!detail || !inner) return;
  const wasOpen = detail.classList.contains("is-open");

  clearSelectedTiles();
  selectedWork = work;
  if (tile) {
    tile.classList.add("is-selected");
    tile.setAttribute("aria-expanded", "true");
  }
  clearTimeout(detailTimer);

  // 閉じるボタン＋詳細カードを作る
  const build = () => {
    const close = createElement("button", "work-detail-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "閉じる");
    close.addEventListener("click", () => {
      closeWorkDetail();
      if (tile) tile.focus();
    });
    return { close, card: createWorkCard(work) };
  };

  // まだ開いていないとき: 高さ0から開く
  if (!wasOpen || prefersReducedMotion()) {
    const { close, card } = build();
    inner.innerHTML = "";
    inner.style.height = "";
    inner.append(close, card);
    detail.inert = false;
    void detail.offsetHeight; // 開くアニメーションを毎回やり直すため
    detail.classList.add("is-open");
    return;
  }

  // もう開いているとき: 前のカードの上に新しいカードをかぶせる
  inner.querySelectorAll(".is-leaving").forEach((n) => n.remove()); // 連打したときの残り
  const oldHeight = inner.offsetHeight;
  const oldClose = inner.querySelector(".work-detail-close");
  if (oldClose) oldClose.remove();
  const oldCard = inner.querySelector(".work-card");
  if (oldCard) oldCard.classList.add("is-leaving"); // 下に敷いたまま薄く消えていく

  const { close, card } = build();
  card.classList.add("is-arriving"); // 上からかぶさる
  inner.append(close, card);

  // 高さは前のカード → 新しいカードへなめらかに変える
  inner.style.height = `${oldHeight}px`;
  const newHeight = card.offsetHeight + 8; // 8 = .work-detail-inner の padding-bottom
  requestAnimationFrame(() => { inner.style.height = `${newHeight}px`; });

  detailTimer = setTimeout(() => {
    if (oldCard) oldCard.remove();
    card.classList.remove("is-arriving");
    inner.style.height = "";
  }, DETAIL_ANIM_MS);
}

function renderWorksList(kind) {
  currentKind = WORK_KINDS[kind] ? kind : "games";
  const select = document.getElementById("works-kind");
  if (select) select.value = currentKind;

  const list = document.getElementById("works-list");
  if (!list) return;
  closeWorkDetail();
  list.innerHTML = "";
  list.scrollLeft = 0;

  const items = WORK_KINDS[currentKind]();
  if (items.length === 0) {
    list.appendChild(createElement("p", "works-empty", "作品は準備中です。"));
    updateWorksNav();
    return;
  }

  // 横にスクロールして見えたタイルから順にふわっと出す
  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const tile = entry.target;
          tile.classList.add("is-visible");
          observer.unobserve(tile);
          // 出終わったら遅れをなくす(ホバーの反応が遅くならないように)
          setTimeout(() => { tile.style.transitionDelay = ""; }, 1000);
        });
      }, { threshold: 0.3 })
    : null;

  items.forEach((work, i) => {
    const tile = createWorkTile(work);
    if (observer) {
      tile.classList.add("reveal");
      tile.style.transitionDelay = `${(i % 4) * 0.08}s`;
      observer.observe(tile);
    }
    list.appendChild(tile);
  });

  updateWorksNav();
}

// PICK UP などから作品を開く: WORKS 欄へスクロールして、その作品の詳細を出す
function openWork(work) {
  const kind = WORK_KINDS.webapps().includes(work) ? "webapps" : "games";
  if (kind !== currentKind) renderWorksList(kind);

  const index = WORK_KINDS[kind]().indexOf(work);
  const tile = document.querySelectorAll("#works-list .work-tile")[index];
  const list = document.getElementById("works-list");
  if (tile && list) {
    tile.classList.add("is-visible");
    list.scrollLeft = Math.max(0, tile.offsetLeft - 8);
  }
  showWorkDetail(work, tile);
  if (list) list.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

function setupWorksBrowser() {
  const select = document.getElementById("works-kind");
  const list = document.getElementById("works-list");
  if (select) select.addEventListener("change", () => renderWorksList(select.value));
  if (!list) return;

  const scrollByPage = (dir) => {
    list.scrollBy({ left: dir * list.clientWidth * 0.8, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  const prev = document.getElementById("works-prev");
  const next = document.getElementById("works-next");
  if (prev) prev.addEventListener("click", () => scrollByPage(-1));
  if (next) next.addEventListener("click", () => scrollByPage(1));

  list.addEventListener("scroll", updateWorksNav, { passive: true });
  window.addEventListener("resize", updateWorksNav);
}

// ============================================================
// 自己紹介タブの「いちばん見てほしい作品」
// works.js で featured: true を付けた作品(なければ先頭)を大きく出す。
// 動画ファイルは音なしでループ再生、ない間はサムネ画像を出す。
// クリックすると WORKS 欄に移って、その作品の詳細カードが開く。
// ============================================================

function renderFeatured() {
  const box = document.getElementById("featured");
  if (!box || typeof WORKS === "undefined" || WORKS.length === 0) return;
  const work = WORKS.find((w) => w.featured) || WORKS[0];

  const card = createElement("a", "featured-card");
  card.href = "#works";
  card.setAttribute("aria-label", `${work.title} の詳細を見る`);

  // 動画(またはサムネ)
  const media = createElement("div", "featured-media");
  media.appendChild(createElement("span", "work-tile-placeholder", (work.title || "?").slice(0, 1)));

  const showThumb = () => {
    if (!work.thumbnail) return;
    const img = createElement("img", "featured-thumb");
    img.src = work.thumbnail;
    img.alt = "";
    img.onerror = () => img.remove();
    media.appendChild(img);
  };

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (work.video && !getYouTubeId(work.video) && !reduceMotion) {
    const video = createElement("video", "featured-video");
    video.src = work.video;
    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute("aria-hidden", "true");
    if (work.thumbnail) video.poster = work.thumbnail;
    // 動画ファイルがまだない間はサムネに切り替え
    video.addEventListener("error", () => { video.remove(); showThumb(); });
    media.appendChild(video);
  } else {
    showThumb();
  }
  card.appendChild(media);

  // 下の説明(工夫したところだけ)
  const body = createElement("div", "featured-body");
  const head = createElement("div", "featured-head");
  head.appendChild(createElement("h3", "featured-title", work.title));
  if (work.genre) head.appendChild(createElement("span", "featured-genre", work.genre));
  body.appendChild(head);

  if (work.points && work.points.length) {
    const list = createElement("ul", "work-points");
    work.points.forEach((p) => list.appendChild(createElement("li", "", p)));
    body.appendChild(list);
  }
  body.appendChild(createElement("span", "featured-more", "詳しく見る →"));
  card.appendChild(body);

  card.addEventListener("click", (e) => {
    e.preventDefault();
    openWork(work);
  });

  box.appendChild(card);
}

function renderWorks() {
  setupWorksBrowser();
  renderWorksList("games");
  renderFeatured();
}

// ============================================================
// ポートフォリオ名・名前・学校名の差し込み(profile.js の PROFILE から)
// data-profile="site" / "name" / "school" が付いた要素の中身を書き換える。
// ============================================================

function applyProfile() {
  if (typeof PROFILE === "undefined") return;

  document.querySelectorAll("[data-profile]").forEach((el) => {
    const value = PROFILE[el.dataset.profile];
    if (value) el.textContent = value;
  });

  // タブのタイトル: トップは「ポートフォリオ名」、自己紹介ページは「自己紹介 | ポートフォリオ名」
  if (PROFILE.site) {
    document.title = document.getElementById("about-me") ? `自己紹介 | ${PROFILE.site}` : PROFILE.site;
  }
}

// ============================================================
// ライト/ダーク切り替え
// 最初のモードは index.html の <head> 内で決めている。
// ボタンを押すと切り替えて、選んだモードをブラウザに保存する。
// ============================================================

function setupThemeToggle() {
  const button = document.getElementById("theme-toggle");
  if (!button) return;

  const update = () => {
    const isDark = document.documentElement.dataset.theme !== "light";
    button.textContent = isDark ? "☀️" : "🌙";
    const label = isDark ? "ライトモードにする" : "ダークモードにする";
    button.setAttribute("aria-label", label);
    button.title = label;
  };

  button.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    update();
  });

  update();
}

// ============================================================
// スクロールで要素をふわっと表示する
// ============================================================

function setupReveal() {
  const targets = document.querySelectorAll(
    ".section-title, .about-text, .featured-card, .skill, .link-list"
  );

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((el, i) => {
    el.classList.add("reveal");
    // 並んでいるカードは少しずつずらして出す
    if (el.matches(".skill, .work-tile")) el.style.transitionDelay = `${(i % 3) * 0.08}s`;
    observer.observe(el);
  });
}

// ============================================================
// 雪を降らせる(背景の <canvas id="snow"> に描く)
// 雪の色は style.css の --snow-flake。動きを減らす設定の人には止まった雪だけ出す
// ============================================================

function setupSnow() {
  const canvas = document.getElementById("snow");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let color = "#fff";
  const flakes = [];

  const makeFlake = (anywhere) => ({
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -6,
    r: 1 + Math.random() * 2.4,          // 大きさ
    speed: 0.3 + Math.random() * 0.7,    // 落ちる速さ
    phase: Math.random() * Math.PI * 2,  // 横ゆれ
    sway: 0.2 + Math.random() * 0.5,
  });

  let sky = {};

  const readColor = () => {
    const css = getComputedStyle(document.documentElement);
    color = css.getPropertyValue("--snow-flake").trim() || "#fff";
    sky = {
      body: css.getPropertyValue("--celestial").trim() || "#f5edd3",
      glow: css.getPropertyValue("--celestial-glow").trim() || "rgba(245, 237, 211, 0.35)",
      isLight: document.documentElement.dataset.theme === "light",
    };
  };

  // 右上に月(夜は三日月)か太陽(昼)を描く。雪より奥
  const drawSky = () => {
    const r = Math.max(18, Math.min(34, width * 0.06)) * (sky.isLight ? 1.15 : 1);
    const cx = width - r * 3;
    const cy = r * 3;

    // まわりのふんわりした光
    const glow = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * (sky.isLight ? 4 : 3.2));
    glow.addColorStop(0, sky.glow);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - r * 4, cy - r * 4, r * 8, r * 8);

    ctx.fillStyle = sky.body;
    if (sky.isLight) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 三日月: 丸から、右上にずらした丸をくりぬく
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.45, cy - r * 0.3, r * 0.9, 0, Math.PI * 2);
      ctx.fill("evenodd");
      ctx.restore();
    }
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 画面の広さに合わせて量を決める(多すぎないように上限つき)
    const count = Math.min(120, Math.round((width * height) / 14000));
    while (flakes.length < count) flakes.push(makeFlake(true));
    flakes.length = count;
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    drawSky();
    ctx.fillStyle = color;
    flakes.forEach((f) => {
      ctx.globalAlpha = 0.35 + (f.r / 3.4) * 0.65;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  };

  const step = () => {
    flakes.forEach((f, i) => {
      f.y += f.speed * (0.6 + f.r / 3);
      f.phase += 0.01;
      f.x += Math.sin(f.phase) * f.sway;
      if (f.y > height + 6 || f.x < -10 || f.x > width + 10) flakes[i] = makeFlake(false);
    });
    draw();
    requestAnimationFrame(step);
  };

  readColor();
  resize();
  window.addEventListener("resize", () => { resize(); if (reduceMotion) draw(); });

  // 昼/夜を切り替えたら雪の色も変える
  new MutationObserver(() => { readColor(); if (reduceMotion) draw(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  if (reduceMotion) draw();
  else requestAnimationFrame(step);
}

// ============================================================
// 町並みの時計台の針を、今の時刻(日本時間)に合わせて動かす
// ============================================================

function setupTownClock() {
  const hour = document.getElementById("town-clock-hour");
  const minute = document.getElementById("town-clock-minute");
  if (!hour || !minute) return;
  const cx = 305; // 時計の中心(index.html の .town-clock-face と同じ)
  const cy = 117;
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo", hour: "numeric", minute: "numeric", second: "numeric", hour12: false,
  });

  const update = () => {
    const parts = {};
    format.formatToParts(new Date()).forEach((p) => { parts[p.type] = Number(p.value); });
    const h = parts.hour % 12;
    const m = parts.minute;
    const s = parts.second;
    hour.setAttribute("transform", `rotate(${h * 30 + m * 0.5} ${cx} ${cy})`);
    minute.setAttribute("transform", `rotate(${m * 6 + s * 0.1} ${cx} ${cy})`);
  };

  update();
  setInterval(update, 10000);
}

applyProfile();
renderWorks();
setupThemeToggle();
setupReveal();
setupSnow();
setupTownClock();
setupNav();

// 「#works」付きで開いたときは、作品が並んで高さが決まってからその位置へ
window.addEventListener("load", () => {
  const name = location.hash.slice(1);
  if (name && name !== "about") scrollToSection(name, false);
  else window.scrollTo(0, 0);
});
