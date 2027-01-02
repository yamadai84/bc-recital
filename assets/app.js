// data/content.json（スプシの「反映」で書き出される）を読み込んで、トップ・会場ページの中身を作る。
// スプシで空欄の項目は「未定」と表示する。

const ROOT = document.body.dataset.root || './';
const AREAS = {
  kanto:  { city: '東京', cls: 'kanto' },
  kyushu: { city: '福岡', cls: 'kyushu' },
};
const TBD = '未定';

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// 空なら「未定」
// 会場名は、空白で区切った言葉の途中で改行しないようにする
function placeName(x) {
  return x ? String(x).split(/[ 　]+/).map((w) => `<span style="display:inline-block">${esc(w)}</span>`).join(' ') : val(x);
}
function val(s, empty = TBD) {
  return s ? esc(s) : `<span class="tbd">${esc(empty)}</span>`;
}
// URL が入っていればリンク、なければ押せない「未定」ボタン
function linkBtn(url, label, cls = 'line', empty = TBD) {
  if (url) return `<a class="btn ${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  return `<span class="btn off">${esc(label)}（${esc(empty)}）</span>`;
}
function lines(s) {
  return String(s || '').split('\n').map((x) => x.replace(/^[\s・⚫︎●◯○■-]+/, '').trim()).filter(Boolean);
}
// 複数行の文章：行の頭が「※」なら小さい注意書き、「・」なら箇条書き、「！」なら赤文字にする。
// 注意書きは読みやすいように文ごとに改行する
function rich(s) {
  return String(s || '').split('\n').map((x) => x.trim()).filter(Boolean).map((x) => {
    const red = x[0] === '！';
    const m = /^([※・]?)\s*(.*)$/.exec(red ? x.slice(1).trim() : x);
    const cls = [{ '※': 'kome', '・': 'dot' }[m[1]], red && 'red'].filter(Boolean).join(' ');
    return `<p class="${cls}">${esc(m[2]).replace(/。(?=[^）」])/g, '。<br>')}</p>`;
  }).join('');
}
// 「共通」とその会場の行だけを取り出す
function forArea(rows, area) {
  const city = AREAS[area].city;
  return (rows || []).filter((r) => !r['会場'] || r['会場'] === '共通' || r['会場'].includes(city));
}
// Google ドライブの共有リンクは画像として表示できる URL に変換する
function imageSrc(src) {
  const m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/.exec(src || '');
  if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1600`;
  return /^https?:/.test(src) ? src : ROOT + src;
}
function youtubeId(url) {
  const m = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(url || '');
  return m ? m[1] : '';
}

// ───── トップページ ─────
function renderTop(d) {
  const s = d.settings;
  const box = (area) => {
    const v = d.venues[area];
    const c = AREAS[area].cls;
    return `
      <div class="venue-box ${c}">
        <span><span class="tag ${c}">${esc(v['発表会名'])}</span></span>
        <p class="date">${val(v['開催日'])}</p>
        <p class="place">${placeName(v['会場名'])}</p>
        <a class="btn ${c} block" href="${area}/">${esc(v['発表会名'])}のページへ</a>
      </div>`;
  };
  const aims = lines(s['ABOUT目的']);
  const photos = d.photos || [];

  document.getElementById('main').innerHTML = `
  <div class="hero">
    <div class="inner">
      <img class="kv" src="assets/img/kv.jpg" alt="Be Color Recital 2027 キービジュアル">
      <div>
        <img class="title-logo" src="assets/img/logo_recital.webp" alt="">
        <h1>${esc(s['イベント名'])}</h1>
        <p class="lead pre">${esc(s['リード文'])}</p>
        <div class="venue-pair">${box('kanto')}${box('kyushu')}</div>
      </div>
    </div>
  </div>

  <section id="about">
    <div class="inner">
      <h2>Be Color 発表会とは</h2>
      <div class="about">
        <div>
          <p class="catch">${esc(s['ABOUT見出し'])}</p>
          ${lines(s['ABOUT本文']).map((p) => `<p>${esc(p)}</p>`).join('')}
        </div>
        <div class="${aims.length ? '' : 'hidden'}">
          <p class="aims-title">${esc(s['ABOUT目的の見出し'] || '発表会の目的')}</p>
          <ul class="aims">${aims.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
      </div>
    </div>
  </section>

  <section id="photo" class="gray ${photos.length ? '' : 'hidden'}">
    <div class="inner">
      <h2>${esc(s['写真の見出し'] || '発表会の様子')}</h2>
      <div class="gallery">${photos.map((p, i) => `<button type="button" data-i="${i}" aria-label="写真を拡大"><img src="${esc(imageSrc(p['画像']))}" alt="${esc(p['説明'])}" loading="lazy"></button>`).join('')}</div>
    </div>
  </section>

  <section id="contact">
    <div class="inner">
      <h2>お問い合わせ</h2>
      <div class="contact">
        <div>
          <h3>生徒・保護者の方</h3>
          <p class="pre">${esc(s['問い合わせ（生徒・保護者）'])}</p>
        </div>
        <div>
          <h3>その他の方</h3>
          <p class="pre">${esc(s['問い合わせ（その他）'])}</p>
          <p>${linkBtn(s['問い合わせフォームURL'], 'お問い合わせフォーム', '', '準備中')}</p>
        </div>
      </div>
    </div>
  </section>

  <dialog class="lightbox" id="lightbox">
    <img id="lbImg" alt="">
    <div class="bar"><button type="button" id="lbPrev">前へ</button><span id="lbCount"></span><button type="button" id="lbNext">次へ</button><button type="button" id="lbClose">閉じる</button></div>
  </dialog>`;

  setupLightbox(photos);
}

function setupLightbox(photos) {
  const dlg = document.getElementById('lightbox');
  if (!dlg || !photos.length) return;
  let cur = 0;
  const show = (i) => {
    cur = (i + photos.length) % photos.length;
    document.getElementById('lbImg').src = imageSrc(photos[cur]['画像']);
    document.getElementById('lbImg').alt = photos[cur]['説明'] || '';
    document.getElementById('lbCount').textContent = `${cur + 1} / ${photos.length}`;
  };
  document.querySelectorAll('.gallery button').forEach((b) => b.addEventListener('click', () => { show(+b.dataset.i); dlg.showModal(); }));
  document.getElementById('lbPrev').onclick = () => show(cur - 1);
  document.getElementById('lbNext').onclick = () => show(cur + 1);
  document.getElementById('lbClose').onclick = () => dlg.close();
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
}

// ───── 会場ページ ─────
function renderVenue(d, area) {
  const row = (name, html, cls = '', sub = '') =>
    `<tr><th>${name}${sub ? `<small>${esc(sub)}</small>` : ''}</th><td class="rich ${cls}">${html || val('')}</td></tr>`;
  const v = d.venues[area];
  const other = area === 'kanto' ? 'kyushu' : 'kanto';
  const o = d.venues[other];
  const news = forArea(d.news, area);
  const tt = forArea(d.timetable, area);
  const prices = forArea(d.prices, area);
  const rules = forArea(d.rules, area);
  const vid = youtubeId(v['動画URL']);
  const s = d.settings;

  // チケット欄のボタン（長い表の前と後ろの両方に置く）
  const ticketBtns = `<div class="ticket-actions">
        ${linkBtn(v['チケット購入URL'], 'チケット購入ページ', 'area', v['販売開始の案内'] || TBD)}
        ${linkBtn(v['座席表URL'], '座席表')}
      </div>`;

  document.title = `${v['発表会名']}｜${s['イベント名'] || 'Be Color 発表会'}`;

  document.getElementById('main').innerHTML = `
  <div class="page-head">
    <div class="inner">
      <div>
        <p class="crumb"><a href="../">${esc(s['イベント名'])}</a> ／ ${esc(v['発表会名'])}</p>
        <h1>${esc(v['発表会名'])}</h1>
        <p class="date">${val(v['開催日'])}</p>
        <p class="place">${placeName(v['会場名'])}</p>
        <div class="actions">
          <a class="btn area" href="#ticket">チケット</a>
          <a class="btn line" href="#timetable">タイムテーブル</a>
          <a class="btn line" href="#access">アクセス</a>
        </div>
      </div>
      <img class="kv-thumb" src="../assets/img/kv.jpg" alt="">
    </div>
  </div>

  <section id="news" class="${news.length ? '' : 'hidden'}">
    <div class="inner">
      <h2>お知らせ</h2>
      <ul class="news">${news.map((n) => `<li><time>${esc(n['日付'])}</time><span>${n['リンク'] ? `<a href="${esc(n['リンク'])}" target="_blank" rel="noopener">${esc(n['内容'])}</a>` : esc(n['内容'])}</span></li>`).join('')}</ul>
    </div>
  </section>

  <section id="info" class="${news.length ? 'gray' : ''}">
    <div class="inner">
      <h2>公演情報</h2>
      <table class="info">
        <tr><th>開催日</th><td><strong>${val(v['開催日'])}</strong></td></tr>
        <tr><th>開場／開演</th><td>${v['開場'] || v['開演'] ? `${val(v['開場'])}／${val(v['開演'])}` : val('')}</td></tr>
        <tr><th>終演予定</th><td>${val(v['終演予定'])}</td></tr>
        <tr><th>会場</th><td>${placeName(v['会場名'])}${v['住所'] ? `<br><span class="note">${esc(v['住所'])}</span>` : ''}</td></tr>
        <tr><th>主催</th><td>${esc(s['主催'] || 'ダブルダッチスクール Be Color')}</td></tr>
      </table>
      <p style="margin-top:16px">${linkBtn(v['発表会概要URL'], '発表会 概要（資料）')}</p>
    </div>
  </section>

  <section id="video" class="${vid ? '' : 'hidden'}">
    <div class="inner">
      <h2>${esc(v['動画の見出し'] || '動画')}</h2>
      ${vid ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${vid}" title="${esc(v['動画の見出し'])}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>` : ''}
    </div>
  </section>

  <section id="timetable" class="gray">
    <div class="inner">
      <h2>タイムテーブル・出演順</h2>
      <div class="two-col">
        <div>
          ${tt.length
            ? `<table class="tt">${tt.map((r) => `<tr><th>${esc(r['時刻'])}</th><td>${esc(r['内容'])}</td></tr>`).join('')}</table>
               <p class="note">※時間は前後することがあります</p>`
            : `<div class="empty-box">タイムテーブルは未定です<br>決まり次第お知らせします</div>`}
        </div>
        <div class="doc-links">
          ${linkBtn(v['タイムテーブルURL'], 'タイムテーブル（資料）')}
          ${linkBtn(v['出演順URL'], '出演順')}
        </div>
      </div>
    </div>
  </section>

  <section id="ticket">
    <div class="inner">
      <h2>観覧チケット</h2>
      ${v['チケット準備中の案内'] ? `<div class="empty-box pre">${esc(v['チケット準備中の案内'])}</div>` : `
      <div class="rich">${rich(v['チケット案内'])}</div>
      ${v['販売の見出し'] ? `<p class="sale-title">${esc(v['販売の見出し'])}</p>` : ''}
      ${ticketBtns}
      <table class="ticket-meta">
        ${row('販売期間', rich(v['販売期間']), 'lead')}
        ${row('販売価格', `
          ${prices.length
            ? `<table class="price">${prices.map((r) => `<tr><th>${esc(r['区分'])}</th><td>${val(r['料金'])}</td></tr>`).join('')}</table>`
            : val('')}
          ${rich(v['料金の注意'])}`, '', v['販売価格の補足'])}
        ${row('販売枚数', rich(v['販売枚数']), 'lead')}
        ${row('座席について', rich(v['座席について']))}
        ${v['エリアの配置'] ? row('エリアの配置', rich(v['エリアの配置'])) : ''}
        ${row('決済方法', rich(v['決済方法']))}
        ${v['チケットの注意事項'] ? row('注意事項', rich(v['チケットの注意事項'])) : ''}
      </table>
      ${ticketBtns}
      ${v['次の販売の見出し'] ? `<p class="sale-title next">${esc(v['次の販売の見出し'])}</p><div class="rich">${rich(v['次の販売の案内']) || val('')}</div>` : ''}`}
    </div>
  </section>

  <section id="access" class="gray">
    <div class="inner">
      <h2>会場へのアクセス</h2>
      <div class="two-col">
        ${v['地図の検索ワード'] ? `<iframe class="map" loading="lazy" title="地図" src="https://maps.google.com/maps?q=${encodeURIComponent(v['地図の検索ワード'])}&output=embed"></iframe>` : `<div class="empty-box">未定</div>`}
        <div>
          <h3 style="margin-top:0">${placeName(v['会場名'])}</h3>
          ${v['住所'] ? `<p>${esc(v['住所'])}</p>` : ''}
          ${v['アクセス案内'] ? `<p class="pre">${esc(v['アクセス案内'])}</p>` : ''}
        </div>
      </div>
    </div>
  </section>

  <section id="rules">
    <div class="inner">
      <h2>ご観覧の際のご注意</h2>
      ${rules.length ? `<ol class="rules">${rules.map((r) => `<li>${esc(r['内容'])}</li>`).join('')}</ol>` : `<div class="empty-box">準備中です</div>`}
    </div>
  </section>

  <section class="gray">
    <div class="inner">
      <div class="other-venue">
        <a class="${AREAS[other].cls}" href="../${other}/"><strong>${esc(o['発表会名'])}のページ</strong><span>${esc(o['開催日'] || TBD)}　${esc(o['会場名'] || '')}</span></a>
        <a class="contact-link" href="../#contact"><strong>お問い合わせ</strong><span>生徒・保護者の方は担当講師へ</span></a>
      </div>
    </div>
  </section>`;
}

// フッターのSNSリンク
function renderFooter(s) {
  const nav = document.getElementById('footNav');
  [['Instagram', s['InstagramURL']], ['YouTube', s['YouTubeURL']], ['スクール公式サイト', s['公式サイトURL']]].forEach(([label, url]) => {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url; a.textContent = label; a.target = '_blank'; a.rel = 'noopener';
    nav.append(a);
  });
}

// スマホ用メニュー
(function () {
  const btn = document.getElementById('menuBtn');
  const nav = document.getElementById('gnav');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => btn.setAttribute('aria-expanded', nav.classList.toggle('open')));
  nav.addEventListener('click', (e) => { if (e.target.tagName === 'A') nav.classList.remove('open'); });
})();

// フォントの見比べ用：URL の最後に ?font=Zen+Kaku+Gothic+New などを付けると切り替わる
(function () {
  const font = new URLSearchParams(location.search).get('font');
  if (!font) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  // フォントごとに用意されている太さだけを読み込む（無い太さを頼むと読み込みに失敗するため）
  const weights = { 'BIZ UDPGothic': '400;700', 'IBM Plex Sans JP': '400;500;700', 'Zen Kaku Gothic New': '400;500;700;900' }[font] || '400;500;700;900';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font).replace(/%20/g, '+')}:wght@${weights}&display=swap`;
  document.head.append(link);
  document.documentElement.style.setProperty('--font', `"${font}"`);
  // ページ内リンクにも付けて、移動しても同じフォントで見られるようにする
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || /^https?:|^#/.test(a.getAttribute('href'))) return;
    const u = new URL(a.href);
    u.searchParams.set('font', font);
    a.href = u.toString();
  }, true);
})();

fetch(`${ROOT}data/content.json?t=${Date.now()}`)
  .then((r) => r.json())
  .then((d) => {
    if (document.body.dataset.page === 'venue') renderVenue(d, document.body.dataset.area);
    else renderTop(d);
    renderFooter(d.settings);
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  })
  .catch(() => {
    document.getElementById('main').innerHTML = '<div class="loading">読み込みに失敗しました。時間をおいて再読み込みしてください。</div>';
  });
