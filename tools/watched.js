const DATA = __DATA__;

(function () {
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  const countLabel = document.getElementById('countLabel');
  const watchedCountEl = document.getElementById('watchedCount');
  const waitlistCountEl = document.getElementById('waitlistCount');
  const goodCountEl = document.getElementById('goodCount');
  const trashCountEl = document.getElementById('trashCount');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const randomBtn = document.getElementById('randomBtn');
  const randomBtn2 = document.getElementById('randomBtn2');
  const resetBtn = document.getElementById('resetBtn');
  const modal = document.getElementById('modal');
  const closeBtn = document.getElementById('closeBtn');
  const rerollBtn = document.getElementById('rerollBtn');
  const mTitle = document.getElementById('mTitle');
  const mOrig = document.getElementById('mOrig');
  const mNote = document.getElementById('mNote');
  const mMeta = document.getElementById('mMeta');
  const mDesc = document.getElementById('mDesc');
  const mCredits = document.getElementById('mCredits');
  const mPoster = document.getElementById('mPoster');
  const mLink = document.getElementById('mLink');
  const mEyebrow = document.getElementById('mEyebrow');
  const mWatch = document.getElementById('mWatch');
  const mWaitBtn = document.getElementById('mWaitBtn');
  const mGoodBtn = document.getElementById('mGoodBtn');
  const mTrashBtn = document.getElementById('mTrashBtn');
  const mRemoveBtn = document.getElementById('mRemoveBtn');
  const mCopy = document.getElementById('mCopy');
  const mQuickLinks = document.getElementById('mQuickLinks');
  const quickLinksEl = document.getElementById('quickLinks');
  const linkModal = document.getElementById('linkModal');
  const linkEyebrow = document.getElementById('linkEyebrow');
  const linkTitle = document.getElementById('linkTitle');
  const linkName = document.getElementById('linkName');
  const linkUrl = document.getElementById('linkUrl');
  const linkColor = document.getElementById('linkColor');
  const linkSwatches = document.getElementById('linkSwatches');
  const linkError = document.getElementById('linkError');
  const linkSave = document.getElementById('linkSave');
  const linkDelete = document.getElementById('linkDelete');
  const linkCancel = document.getElementById('linkCancel');
  const mWaitView = document.getElementById('mWaitView');
  const mWaitViewText = document.getElementById('mWaitViewText');
  const mGoodView = document.getElementById('mGoodView');
  const mGoodViewText = document.getElementById('mGoodViewText');
  const statFilms = document.getElementById('statFilms');
  const statSeries = document.getElementById('statSeries');
  const statCartoons = document.getElementById('statCartoons');
  const statAnime = document.getElementById('statAnime');
  const topCount = document.getElementById('topCount');
  const footerCount = document.getElementById('footerCount');
  const strip = document.getElementById('strip');
  const rollOverlay = document.getElementById('rollOverlay');
  const confirmModal = document.getElementById('confirmModal');
  const confirmTitle = document.getElementById('confirmTitle');
  const confirmText = document.getElementById('confirmText');
  const confirmOk = document.getElementById('confirmOk');
  const confirmCancel = document.getElementById('confirmCancel');
  const watchModal = document.getElementById('watchModal');
  const wTitle = document.getElementById('wTitle');
  const wOrig = document.getElementById('wOrig');
  const wKp = document.getElementById('wKp');
  const wScale = document.getElementById('wScale');
  const wHint = document.getElementById('wHint');
  const wSave = document.getElementById('wSave');
  const wRemove = document.getElementById('wRemove');
  const wCancel = document.getElementById('wCancel');
  const waitModal = document.getElementById('waitModal');
  const waitTitle = document.getElementById('waitTitle');
  const waitOrig = document.getElementById('waitOrig');
  const waitNote = document.getElementById('waitNote');
  const waitHint = document.getElementById('waitHint');
  const waitSave = document.getElementById('waitSave');
  const waitRemove = document.getElementById('waitRemove');
  const waitCancel = document.getElementById('waitCancel');
  const goodModal = document.getElementById('goodModal');
  const goodTitle = document.getElementById('goodTitle');
  const goodOrig = document.getElementById('goodOrig');
  const goodScores = document.getElementById('goodScores');
  const goodAvg = document.getElementById('goodAvg');
  const goodNote = document.getElementById('goodNote');
  const goodHint = document.getElementById('goodHint');
  const goodSave = document.getElementById('goodSave');
  const goodRemove = document.getElementById('goodRemove');
  const goodCancel = document.getElementById('goodCancel');
  const rain = document.getElementById('rain');
  const toast = document.getElementById('toast');
  const state = { filter: 'all', q: '', sort: 'year' };
  let current = DATA.slice();
  let lastPick = null;
  let lastFocus = null;
  let detailId = null;

  const LS_STATE = 'polka:watched';
  const LS_LINKS = 'polka:quick-links';
  const DEFAULT_LINK_COLOR = '#d8a45c';
  const STATUSES = ['watched', 'waitlist', 'good', 'trash'];
  const STATUS_TITLES = { watched: '«Просмотрено»', waitlist: '«Лист ожидания»', good: '«Годнота»', trash: '«Корзина»' };
  const STATUS_TARGETS = { watched: '«Просмотрено»', waitlist: '«Лист ожидания»', good: '«Годноту»', trash: '«Корзину»' };
  const STATUS_REMOVE_LABELS = { watched: 'из просмотренного', waitlist: 'из листа ожидания', good: 'из годноты' };
  const GOOD_CRITERIA = [
    ['story', 'Сюжет'],
    ['characters', 'Персонажи'],
    ['visuals', 'Визуал'],
    ['atmosphere', 'Атмосфера'],
  ];
  const initial = loadState();
  let entries = initial.entries;
  let deleted = initial.deleted;
  let quickLinks = loadQuickLinks();
  let editingLinkSlot = -1;
  let confirmResolve = null;
  let rolling = false;
  let ratingTarget = null;
  let selectedRating = 0;
  let goodTarget = null;
  let goodValues = {};
  let toastTimer = 0;

  const isPersonal = (filter) => STATUSES.indexOf(filter) !== -1;
  const category = (f) => {
    if (f.genres.some((g) => /аниме/i.test(g))) return 'anime';
    if (f.genres.some((g) => /мультфильм|анимац/i.test(g))) return 'cartoon';
    return f.kind === 'series' ? 'series' : 'film';
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtRating = (r) => (r == null ? null : Number(r).toFixed(1).replace('.', ','));
  const plural = (n, forms) => {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  };
  const kindLabel = (f) => {
    if (f.genres.some((g) => /аниме/i.test(g))) return f.kind === 'series' ? 'аниме-сериал' : 'аниме-фильм';
    if (f.genres.indexOf('короткометражка') !== -1) return 'короткий метр';
    if (f.genres.indexOf('мультфильм') !== -1) return f.kind === 'series' ? 'мультсериал' : 'мультфильм';
    return f.kind === 'series' ? 'сериал' : 'фильм';
  };
  const duration = (m) => {
    if (!m) return '';
    if (m < 60) return m + ' мин';
    const h = Math.floor(m / 60), mm = m % 60;
    return h + ' ч' + (mm ? ' ' + mm + ' мин' : '');
  };
  const haystack = (f) => [f.title, f.original, f.note, f.genres.join(' '), f.country.join(' '), f.director.join(' '), f.cast.join(' ')].join(' ').toLowerCase();
  const statusOf = (id) => entries[id]?.status || '';
  const countStatus = (status) => Object.values(entries).filter((e) => e.status === status).length;
  const goodAvgValue = (entry) => {
    if (!entry || entry.status !== 'good') return 0;
    const values = GOOD_CRITERIA.map(([key]) => Number(entry.scores?.[key]) || 0);
    return values.reduce((sum, v) => sum + v, 0) / GOOD_CRITERIA.length;
  };
  const goodAvgLabel = (entry) => goodAvgValue(entry).toFixed(1).replace('.', ',');

  function getStore(kind) {
    try {
      return kind === 'session' ? window.sessionStorage : window.localStorage;
    } catch {
      return null;
    }
  }
  function readStore(kind, key) {
    const store = getStore(kind);
    if (!store) return null;
    try { return store.getItem(key); } catch { return null; }
  }
  function writeStore(kind, key, value) {
    const store = getStore(kind);
    if (!store) return false;
    try { store.setItem(key, value); return true; } catch { return false; }
  }
  function safeParse(raw, fallback) {
    try { const v = JSON.parse(raw); return v && typeof v === 'object' ? v : fallback; } catch { return fallback; }
  }
  function normalizeLinkColor(value) {
    const color = String(value || '').trim();
    return /^#[0-9a-f]{6}$/i.test(color) ? color : DEFAULT_LINK_COLOR;
  }
  function hexLuminance(hex) {
    const value = normalizeLinkColor(hex).slice(1);
    const rgb = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
    const linear = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }
  function contrastRatio(a, b) {
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }
  function linkInk(hex) {
    const luminance = hexLuminance(hex);
    const dark = '#15110b';
    const light = '#f8f1e5';
    return contrastRatio(luminance, hexLuminance(dark)) >= contrastRatio(luminance, hexLuminance(light)) ? dark : light;
  }
  function normalizeLinkUrl(value) {
    let url = String(value || '').trim();
    if (!url) return '';
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'https://' + url;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
      return parsed.href;
    } catch {
      return '';
    }
  }
  function normalizeLink(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const url = normalizeLinkUrl(raw.url);
    if (!url) return null;
    const name = String(raw.name || '').trim().slice(0, 28) || new URL(url).hostname.replace(/^www\./, '');
    return { name, url, color: normalizeLinkColor(raw.color) };
  }
  function loadQuickLinks() {
    let parsed = safeParse(readStore('local', LS_LINKS), []);
    if (!Array.isArray(parsed)) parsed = [];
    return Array.from({ length: 4 }, (_, index) => normalizeLink(parsed[index]));
  }
  function saveQuickLinks() {
    writeStore('local', LS_LINKS, JSON.stringify(quickLinks));
  }
  function applyLinkVisual(el, link) {
    el.classList.toggle('is-empty', !link);
    el.classList.toggle('is-set', !!link);
    if (link) {
      el.style.setProperty('--link-color', link.color);
      el.style.setProperty('--link-ink', linkInk(link.color));
    } else {
      el.style.removeProperty('--link-color');
      el.style.removeProperty('--link-ink');
    }
  }
  function openLink(slot) {
    const link = quickLinks[slot];
    if (!link) return;
    window.open(link.url, '_blank', 'noopener');
  }
  function bindLinkButton(el, slot) {
    let timer = 0;
    let longPressed = false;
    const clear = () => {
      if (timer) { clearTimeout(timer); timer = 0; }
    };
    const start = (event) => {
      if (!quickLinks[slot]) return;
      if (event.button != null && event.button !== 0) return;
      longPressed = false;
      clear();
      timer = setTimeout(() => {
        timer = 0;
        longPressed = true;
        if (navigator.vibrate) navigator.vibrate(12);
        openLinkModal(slot);
      }, 650);
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', clear);
    el.addEventListener('pointerleave', clear);
    el.addEventListener('pointercancel', clear);
    el.addEventListener('click', (event) => {
      if (longPressed) {
        event.preventDefault();
        longPressed = false;
        return;
      }
      if (quickLinks[slot]) openLink(slot);
      else openLinkModal(slot);
    });
    el.addEventListener('contextmenu', (event) => {
      if (!quickLinks[slot]) return;
      event.preventDefault();
      longPressed = true;
      openLinkModal(slot);
    });
  }
  function renderCardQuickLinks() {
    if (!mQuickLinks) return;
    mQuickLinks.innerHTML = '';
    const filled = quickLinks.map((link, index) => ({ link, index })).filter((item) => item.link);
    if (!filled.length) {
      mQuickLinks.hidden = true;
      return;
    }
    mQuickLinks.hidden = false;
    for (const { link, index } of filled) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quick-chip is-custom';
      button.dataset.linkSlot = String(index);
      button.textContent = link.name;
      button.style.setProperty('--link-color', link.color);
      button.style.setProperty('--link-ink', linkInk(link.color));
      button.setAttribute('aria-label', 'Открыть ссылку «' + link.name + '». Удерживайте, чтобы изменить.');
      bindLinkButton(button, index);
      mQuickLinks.appendChild(button);
    }
  }
  function renderQuickLinks() {
    if (quickLinksEl) {
      quickLinksEl.querySelectorAll('[data-link-slot]').forEach((button) => {
        const slot = Number(button.dataset.linkSlot);
        const link = quickLinks[slot] || null;
        const label = button.querySelector('.quick-link-label');
        if (label) label.textContent = link ? link.name : 'Добавить ссылку';
        applyLinkVisual(button, link);
        button.setAttribute('aria-label', link
          ? 'Открыть ссылку «' + link.name + '». Удерживайте, чтобы изменить.'
          : 'Добавить быструю ссылку');
      });
    }
    renderCardQuickLinks();
  }
  function syncLinkSwatches(color) {
    if (!linkSwatches) return;
    linkSwatches.querySelectorAll('button[data-color]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.color.toLowerCase() === color.toLowerCase()));
    });
  }
  function openLinkModal(slot) {
    editingLinkSlot = slot;
    const link = quickLinks[slot] || null;
    linkEyebrow.textContent = link ? 'Редактировать ссылку' : 'Быстрая ссылка';
    linkTitle.textContent = link ? 'Изменить ссылку' : 'Добавить ссылку';
    linkSave.textContent = link ? 'Сохранить' : 'Добавить';
    linkDelete.hidden = !link;
    linkName.value = link ? link.name : '';
    linkUrl.value = link ? link.url : '';
    linkColor.value = link ? link.color : DEFAULT_LINK_COLOR;
    linkError.hidden = true;
    syncLinkSwatches(linkColor.value);
    openDialog(linkModal);
    setTimeout(() => linkName.focus(), 60);
  }
  function closeLinkModal() {
    editingLinkSlot = -1;
    closeDialog(linkModal);
  }
  async function saveQuickLink() {
    if (editingLinkSlot < 0) return;
    const url = normalizeLinkUrl(linkUrl.value);
    if (!url) {
      linkError.hidden = false;
      linkUrl.focus();
      return;
    }
    const name = String(linkName.value || '').trim().slice(0, 28) || new URL(url).hostname.replace(/^www\./, '');
    const color = normalizeLinkColor(linkColor.value);
    const existing = quickLinks[editingLinkSlot];
    const changed = existing && (existing.url !== url || existing.name !== name || existing.color !== color);
    if (changed) {
      const ok = await askConfirm(
        'Заменить ссылку?',
        'Кнопка «' + existing.name + '» уже ведёт на ' + existing.url + '. Заменить её?',
        'Заменить'
      );
      if (!ok) return;
    }
    quickLinks[editingLinkSlot] = { name, url, color };
    saveQuickLinks();
    renderQuickLinks();
    closeLinkModal();
    showToast(existing ? 'Ссылка обновлена' : 'Ссылка добавлена');
  }
  async function deleteQuickLink() {
    if (editingLinkSlot < 0) return;
    const link = quickLinks[editingLinkSlot];
    if (!link) return;
    const ok = await askConfirm('Удалить ссылку?', 'Удалить кнопку «' + link.name + '»?', 'Удалить');
    if (!ok) return;
    quickLinks[editingLinkSlot] = null;
    saveQuickLinks();
    renderQuickLinks();
    closeLinkModal();
    showToast('Ссылка удалена');
  }
  async function copyTitle() {
    const title = mTitle.textContent || '';
    if (!title) return;
    try {
      await navigator.clipboard.writeText(title);
      showToast('Название скопировано');
    } catch {
      const area = document.createElement('textarea');
      area.value = title;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); showToast('Название скопировано'); }
      catch { showToast('Не удалось скопировать название'); }
      area.remove();
    }
  }
  function normalizeEntry(id, raw) {
    if (!raw) return null;
    const status = raw.status;
    if (STATUSES.indexOf(status) === -1) return null;
    const entry = { status, updatedAt: String(raw.updatedAt || '') };
    if (status === 'watched') {
      const rating = Number(raw.rating);
      if (!Number.isFinite(rating) || rating < 1 || rating > 10) return null;
      entry.rating = rating;
    }
    if (status === 'waitlist') entry.note = String(raw.note || '');
    if (status === 'good') {
      const scores = raw.scores || {};
      const clean = {};
      for (const [key] of GOOD_CRITERIA) {
        const value = Number(scores[key]);
        if (!Number.isFinite(value) || value < 1 || value > 10) return null;
        clean[key] = value;
      }
      entry.scores = clean;
      entry.note = String(raw.note || '');
    }
    return entry;
  }
  function loadState() {
    const obj = safeParse(readStore('local', LS_STATE), {});
    const out = {}, gone = {};
    if (obj.entries && typeof obj.entries === 'object') {
      for (const [id, raw] of Object.entries(obj.entries)) {
        const e = normalizeEntry(id, raw);
        if (e) out[id] = e;
      }
    } else {
      if (obj.items && typeof obj.items === 'object') {
        for (const [id, raw] of Object.entries(obj.items)) {
          const e = normalizeEntry(id, { ...raw, status: 'watched' });
          if (e) out[id] = e;
        }
      }
      if (obj.waitlist && typeof obj.waitlist === 'object') {
        for (const [id, raw] of Object.entries(obj.waitlist)) {
          const e = normalizeEntry(id, { ...raw, status: 'waitlist' });
          if (e) out[id] = e;
        }
      }
      if (obj.good && typeof obj.good === 'object') {
        for (const [id, raw] of Object.entries(obj.good)) {
          const e = normalizeEntry(id, { ...raw, status: 'good' });
          if (e) out[id] = e;
        }
      }
      if (obj.trash && typeof obj.trash === 'object') {
        for (const [id, raw] of Object.entries(obj.trash)) {
          const e = normalizeEntry(id, { ...raw, status: 'trash' });
          if (e) out[id] = e;
        }
      }
      if (!obj.items && !obj.waitlist && !obj.good && !obj.trash && !obj.entries && !obj.deleted) {
        for (const [id, raw] of Object.entries(obj)) {
          const e = normalizeEntry(id, { ...raw, status: 'watched' });
          if (e) out[id] = e;
        }
      }
    }
    if (obj.deleted && typeof obj.deleted === 'object') {
      for (const [id, ts] of Object.entries(obj.deleted)) gone[id] = String(ts);
    }
    for (const [id, ts] of Object.entries(gone)) {
      if (out[id] && (out[id].updatedAt || '') <= ts) delete out[id];
    }
    return { entries: out, deleted: gone };
  }
  let widgetTimer = 0;
  function pushWidgetData() {
    const plugin = window.Capacitor?.Plugins?.WidgetData;
    if (!plugin || typeof plugin.update !== 'function') return;
    clearTimeout(widgetTimer);
    widgetTimer = setTimeout(() => {
      const free = DATA.filter((f) => !entries[f.id]);
      const counts = { films: 0, series: 0, cartoons: 0, anime: 0, total: free.length };
      for (const film of free) {
        const type = category(film);
        if (type === 'film') counts.films++;
        else if (type === 'series') counts.series++;
        else if (type === 'cartoon') counts.cartoons++;
        else counts.anime++;
      }
      counts.watched = countStatus('watched');
      counts.waitlist = countStatus('waitlist');
      counts.good = countStatus('good');
      counts.trash = countStatus('trash');
      const films = free.map((film) => ({
        id: String(film.id),
        title: film.title,
        year: String(film.year || ''),
        type: category(film),
      }));
      plugin.update({ counts, films: JSON.stringify(films) }).catch(() => {});
    }, 250);
  }

  function saveLocal() {
    writeStore('local', LS_STATE, JSON.stringify({ entries, deleted }));
    pushWidgetData();
  }
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3400);
  }

  function statusMarkup(f) {
    const e = entries[f.id];
    if (!e) return '';
    if (e.status === 'watched') return '<span class="my-rate"><i>МОЯ</i>' + e.rating + '</span>';
    if (e.status === 'good') return '<span class="state-badge is-good">Годнота ' + goodAvgLabel(e) + '</span>';
    if (e.status === 'waitlist') return '<span class="state-badge">В листе</span>';
    return '<span class="state-badge is-trash">В корзине</span>';
  }

  function posterMarkup(f, cls) {
    if (f.posterFile) {
      return '<div class="' + (cls || 'poster') + '">' +
        '<img src="' + esc(f.posterFile) + '" alt="Постер «' + esc(f.title) + '»" loading="lazy" decoding="async" onerror="this.closest(\'.poster\').classList.add(\'broken\');this.remove()">' +
        '<span class="kind">' + kindLabel(f) + '</span>' +
        statusMarkup(f) +
        ratingMarkup(f) +
      '</div>';
    }
    return '<div class="' + (cls || 'poster') + ' fallback">' +
      '<span class="ph"><small>без постера</small><strong>' + esc(f.title) + '</strong></span>' +
      '<span class="kind">' + kindLabel(f) + '</span>' +
      statusMarkup(f) +
      ratingMarkup(f) +
    '</div>';
  }

  function ratingMarkup(f) {
    const r = fmtRating(f.rating);
    return r
      ? '<span class="rate"><i>КП</i>' + r + '</span>'
      : '<span class="rate none">КП —</span>';
  }

  function cardMarkup(f) {
    const year = esc(f.year);
    const country = esc(f.country[0] || '');
    const genres = esc(f.genres.slice(0, 3).join(' · '));
    return '<article class="card" data-id="' + esc(f.id) + '" tabindex="0" role="button" aria-label="Открыть карточку «' + esc(f.title) + '»">' +
      posterMarkup(f) +
      '<div class="card-body">' +
        '<div class="card-meta"><span>' + year + '</span><span class="sep">·</span><span>' + country + '</span></div>' +
        '<h3>' + esc(f.title) + '</h3>' +
        '<p class="genres">' + genres + '</p>' +
      '</div>' +
    '</article>';
  }

  function updateSortLabels() {
    const ratingOpt = sortSelect.querySelector('option[value="rating"]');
    const addedOpt = sortSelect.querySelector('option[value="added"]');
    if (!ratingOpt || !addedOpt) return;
    if (state.filter === 'watched' || state.filter === 'good') {
      ratingOpt.textContent = 'По моей оценке';
      addedOpt.textContent = state.filter === 'watched' ? 'Сначала оценённые' : 'Сначала добавленные';
    } else if (state.filter === 'waitlist' || state.filter === 'trash') {
      ratingOpt.textContent = 'По оценке КП';
      addedOpt.textContent = 'Сначала добавленные';
    } else {
      ratingOpt.textContent = 'По оценке';
      addedOpt.textContent = 'Как в подборке';
    }
  }

  function updateStats() {
    const free = DATA.filter((f) => !entries[f.id]);
    const counts = { film: 0, series: 0, cartoon: 0, anime: 0 };
    for (const film of free) counts[category(film)]++;
    if (statFilms) statFilms.textContent = String(counts.film);
    if (statSeries) statSeries.textContent = String(counts.series);
    if (statCartoons) statCartoons.textContent = String(counts.cartoon);
    if (statAnime) statAnime.textContent = String(counts.anime);
    const label = free.length + ' ' + plural(free.length, ['название', 'названия', 'названий']);
    if (topCount) topCount.textContent = label;
    if (footerCount) footerCount.textContent = label;
    return free.length;
  }

  function apply() {
    const q = state.q.trim().toLowerCase();
    const personal = isPersonal(state.filter);
    const remaining = updateStats();
    current = DATA.filter((f) => {
      const e = entries[f.id];
      if (personal) {
        if (!e || e.status !== state.filter) return false;
      } else {
        if (e) return false;
        if (state.filter !== 'all' && category(f) !== state.filter) return false;
      }
      if (q && haystack(f).indexOf(q) === -1) return false;
      return true;
    });

    if (state.sort === 'year') {
      current.sort((a, b) => Number(b.year) - Number(a.year) || (b.rating || 0) - (a.rating || 0));
    } else if (state.sort === 'rating') {
      current.sort((a, b) => {
        const av = state.filter === 'watched'
          ? (entries[a.id]?.rating || 0)
          : state.filter === 'good'
            ? goodAvgValue(entries[a.id])
            : (a.rating == null ? -1 : a.rating);
        const bv = state.filter === 'watched'
          ? (entries[b.id]?.rating || 0)
          : state.filter === 'good'
            ? goodAvgValue(entries[b.id])
            : (b.rating == null ? -1 : b.rating);
        return bv - av || Number(b.year) - Number(a.year);
      });
    } else if (state.sort === 'title') {
      current.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    } else if (state.sort === 'added' && personal) {
      current.sort((a, b) => (entries[b.id]?.updatedAt || '').localeCompare(entries[a.id]?.updatedAt || ''));
    }

    grid.innerHTML = current.map(cardMarkup).join('');
    empty.hidden = current.length !== 0;
    grid.hidden = current.length === 0;

    if (!current.length) {
      let text = 'Ничего не нашлось.';
      if (state.filter === 'watched' && countStatus('watched') === 0) text = 'Пока ничего не просмотрено.';
      else if (state.filter === 'waitlist' && countStatus('waitlist') === 0) text = 'Лист ожидания пока пуст.';
      else if (state.filter === 'good' && countStatus('good') === 0) text = 'В реальной годноте пока пусто.';
      else if (state.filter === 'trash' && countStatus('trash') === 0) text = 'Корзина пуста.';
      empty.querySelector('p').textContent = text;
      resetBtn.textContent = personal ? 'Показать всю коллекцию' : 'Сбросить фильтры';
    }

    let label;
    if (state.filter === 'watched') label = 'Просмотрено ' + current.length;
    else if (state.filter === 'waitlist') label = 'В листе ожидания ' + current.length;
    else if (state.filter === 'good') label = 'Годнота ' + current.length;
    else if (state.filter === 'trash') label = 'В корзине ' + current.length;
    else if (q || state.filter !== 'all') label = 'Показано ' + current.length + ' из ' + remaining;
    else label = remaining + ' ' + plural(remaining, ['название', 'названия', 'названий']);
    if (personal && q) label += ' из ' + countStatus(state.filter);
    countLabel.textContent = label;

    watchedCountEl.textContent = String(countStatus('watched'));
    waitlistCountEl.textContent = String(countStatus('waitlist'));
    goodCountEl.textContent = String(countStatus('good'));
    trashCountEl.textContent = String(countStatus('trash'));
    updateSortLabels();
  }

  function openDialog(el) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.classList.add('locked');
    const btn = el.querySelector('.close');
    if (btn) btn.focus();
  }

  function closeDialog(el) {
    if (el.hidden) return;
    el.hidden = true;
    if (!document.querySelector('.modal:not([hidden])')) {
      document.body.classList.remove('locked');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
  }

  function handleDeepLink(raw) {
    if (!raw) return;
    try {
      const match = String(raw).match(/^polka:\/\/([^/]+)\/?(.*)$/i);
      if (!match) return;
      const kind = match[1].toLowerCase();
      const value = decodeURIComponent(match[2].replace(/^\/+/, ''));
      if (kind === 'film') {
        const film = DATA.find((x) => String(x.id) === value);
        if (film) {
          fillModal(film, false);
          openDialog(modal);
        }
        return;
      }
      if (kind === 'list') {
        const filter = value || 'all';
        if (filter === 'all' || isPersonal(filter)) {
          state.filter = filter;
          document.querySelectorAll('.filter').forEach((btn) => {
            btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter));
          });
          apply();
          const collection = document.getElementById('collection');
          if (collection) collection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    } catch {}
  }

  function askConfirm(title, text, okLabel) {
    if (confirmResolve) resolveConfirm(false);
    confirmTitle.textContent = title;
    confirmText.textContent = text;
    confirmOk.textContent = okLabel || 'Подтвердить';
    return new Promise((resolve) => {
      confirmResolve = resolve;
      openDialog(confirmModal);
      setTimeout(() => confirmOk.focus(), 60);
    });
  }

  function resolveConfirm(ok) {
    const resolve = confirmResolve;
    confirmResolve = null;
    closeDialog(confirmModal);
    if (resolve) resolve(ok);
  }

  async function confirmMove(id, target) {
    const entry = entries[id];
    if (!entry || entry.status === target) return true;
    const film = DATA.find((x) => x.id === id);
    const title = film ? '«' + film.title + '»' : 'Это произведение';
    return askConfirm(
      'Переместить произведение?',
      title + ' сейчас в разделе ' + STATUS_TITLES[entry.status] + '. Переместить в ' + STATUS_TARGETS[target] + '?',
      'Переместить'
    );
  }

  async function confirmRemove(id) {
    const entry = entries[id];
    if (!entry || entry.status === 'trash') return true;
    const film = DATA.find((x) => x.id === id);
    const title = film ? '«' + film.title + '»' : 'Это произведение';
    return askConfirm(
      'Убрать из раздела?',
      'Убрать ' + title + ' ' + STATUS_REMOVE_LABELS[entry.status] + '? Произведение вернётся в общую коллекцию.',
      'Убрать'
    );
  }

  function detailActions(f) {
    const status = statusOf(f.id);
    mWatch.textContent = status === 'watched' ? 'Изменить оценку' : 'Просмотрено';
    mWaitBtn.textContent = status === 'waitlist' ? 'Изменить заметку' : 'В лист ожидания';
    mGoodBtn.textContent = status === 'good' ? 'Изменить оценку' : 'В годноту';
    mTrashBtn.textContent = status === 'trash' ? 'Вернуть в коллекцию' : 'В корзину';
    mRemoveBtn.hidden = !status || status === 'trash';
    if (!mRemoveBtn.hidden) mRemoveBtn.textContent = 'Убрать ' + STATUS_REMOVE_LABELS[status];
    if (status === 'waitlist') {
      mWaitView.hidden = false;
      mWaitViewText.textContent = entries[f.id].note || 'Без заметки.';
    } else {
      mWaitView.hidden = true;
      mWaitViewText.textContent = '';
    }
    if (status === 'good') {
      mGoodView.hidden = false;
      mGoodViewText.textContent = entries[f.id].note || 'Без заметки.';
    } else {
      mGoodView.hidden = true;
      mGoodViewText.textContent = '';
    }
  }

  function openRating(id) {
    const f = DATA.find((x) => x.id === id);
    if (!f) return;
    ratingTarget = f;
    const e = entries[f.id];
    selectedRating = e && e.status === 'watched' ? e.rating : 0;
    wTitle.textContent = f.title;
    wOrig.textContent = f.original && f.original.toLowerCase() !== f.title.toLowerCase() ? f.original : '';
    wOrig.hidden = !wOrig.textContent;
    wKp.textContent = f.rating != null ? 'Кинопоиск: ' + fmtRating(f.rating) : 'На Кинопоиске пока без оценки';
    wScale.innerHTML = Array.from({ length: 10 }, (_, i) => {
      const v = i + 1;
      const on = selectedRating === v;
      return '<button type="button" data-v="' + v + '" class="' + (on ? 'is-on' : '') + '" aria-label="Оценка ' + v + '" aria-pressed="' + on + '">' + v + '</button>';
    }).join('');
    wSave.disabled = !selectedRating;
    wRemove.hidden = !(e && e.status === 'watched');
    wHint.textContent = e && e.status === 'watched'
      ? 'Твоя оценка: ' + e.rating + '. Можно изменить.'
      : 'Поставь оценку от 1 до 10 — она сохранится только у тебя.';
    openDialog(watchModal);
    setTimeout(() => {
      const el = wScale.querySelector('.is-on') || wScale.querySelector('button');
      if (el) el.focus();
    }, 60);
  }

  function openWaitlist(id) {
    const f = DATA.find((x) => x.id === id);
    if (!f) return;
    detailId = f.id;
    const e = entries[f.id];
    waitTitle.textContent = f.title;
    waitOrig.textContent = f.original && f.original.toLowerCase() !== f.title.toLowerCase() ? f.original : '';
    waitOrig.hidden = !waitOrig.textContent;
    waitNote.value = e && e.status === 'waitlist' ? (e.note || '') : '';
    waitRemove.hidden = !(e && e.status === 'waitlist');
    waitHint.textContent = e && e.status === 'waitlist'
      ? 'Заметка уже сохранена. Можно изменить.'
      : 'Например: смотрю на Netflix, остановился на 2 сезоне 4 серии.';
    openDialog(waitModal);
    setTimeout(() => waitNote.focus(), 60);
  }

  function updateGoodAvg() {
    const values = GOOD_CRITERIA.map(([key]) => Number(goodValues[key]) || 0);
    const complete = values.every((v) => v >= 1);
    goodSave.disabled = !complete;
    goodAvg.textContent = complete
      ? 'Средняя оценка: ' + (values.reduce((s, v) => s + v, 0) / GOOD_CRITERIA.length).toFixed(1).replace('.', ',')
      : 'Поставь все четыре оценки';
  }

  function openGood(id) {
    const f = DATA.find((x) => x.id === id);
    if (!f) return;
    goodTarget = f;
    const e = entries[f.id];
    goodValues = {};
    goodTitle.textContent = f.title;
    goodOrig.textContent = f.original && f.original.toLowerCase() !== f.title.toLowerCase() ? f.original : '';
    goodOrig.hidden = !goodOrig.textContent;
    goodScores.innerHTML = GOOD_CRITERIA.map(([key, label]) => {
      const value = e && e.status === 'good' ? (e.scores[key] || 0) : 0;
      if (value) goodValues[key] = value;
      return '<div class="score-row"><span class="score-label">' + esc(label) + '</span><div class="score-scale" data-key="' + key + '">' +
        Array.from({ length: 10 }, (_, i) => {
          const v = i + 1;
          const on = value === v;
          return '<button type="button" data-key="' + key + '" data-v="' + v + '" class="' + (on ? 'is-on' : '') + '" aria-label="' + esc(label) + ': ' + v + '" aria-pressed="' + on + '">' + v + '</button>';
        }).join('') +
      '</div></div>';
    }).join('');
    goodNote.value = e && e.status === 'good' ? (e.note || '') : '';
    goodRemove.hidden = !(e && e.status === 'good');
    goodHint.textContent = 'Оценка складывается из четырёх критериев, в карточку идёт средняя.';
    updateGoodAvg();
    openDialog(goodModal);
    setTimeout(() => {
      const el = goodScores.querySelector('.is-on') || goodScores.querySelector('button');
      if (el) el.focus();
    }, 60);
  }

  function fillModal(f, isRandom) {
    detailId = f.id;
    mEyebrow.textContent = isRandom ? 'Случайный выбор' : 'Из коллекции';
    mTitle.textContent = f.title;
    mOrig.textContent = f.original && f.original.toLowerCase() !== f.title.toLowerCase() ? f.original : '';
    mOrig.hidden = !mOrig.textContent;
    mNote.textContent = f.note || '';
    mNote.hidden = !f.note;
    mDesc.textContent = f.desc || 'Описание пока не добавлено.';
    mWatch.dataset.id = f.id;
    mWaitBtn.dataset.id = f.id;
    mGoodBtn.dataset.id = f.id;
    mTrashBtn.dataset.id = f.id;
    rerollBtn.hidden = !isRandom;
    detailActions(f);

    mPoster.innerHTML = posterMarkup(f);

    const r = fmtRating(f.rating);
    const meta = [];
    meta.push('<span>' + esc(f.year) + '</span>');
    if (f.country.length) meta.push('<span class="sep">·</span><span>' + esc(f.country.slice(0, 2).join(', ')) + '</span>');
    if (f.duration) meta.push('<span class="sep">·</span><span>' + duration(f.duration) + '</span>');
    if (f.genres.length) meta.push('<span class="sep">·</span><span>' + esc(f.genres.slice(0, 3).join(', ')) + '</span>');
    if (r) {
      const votes = f.votes ? new Intl.NumberFormat('ru-RU').format(f.votes) : '';
      meta.push('<span class="sep">·</span><span class="m-rate">' + r + '</span><span class="sep">·</span><span>' + votes + ' ' + plural(f.votes, ['оценка', 'оценки', 'оценок']) + ' на КП</span>');
    } else {
      meta.push('<span class="sep">·</span><span>без оценки на Кинопоиске</span>');
    }
    const e = entries[f.id];
    if (e) {
      const label = e.status === 'watched'
        ? 'Моя ' + e.rating
        : e.status === 'waitlist'
          ? 'В листе ожидания'
          : e.status === 'good'
            ? 'Реальная годнота · ' + goodAvgLabel(e)
            : 'В корзине';
      meta.push('<span class="sep">·</span><span class="m-rate">' + esc(label) + '</span>');
    }
    mMeta.innerHTML = meta.join('');

    const rows = [];
    if (f.director.length) rows.push(['Режиссёр', f.director.join(', ')]);
    if (f.cast.length) rows.push(['В ролях', f.cast.slice(0, 4).join(', ')]);
    if (f.country.length) rows.push(['Страна', f.country.join(', ')]);
    rows.push(['Тип', kindLabel(f)]);
    mCredits.innerHTML = rows.map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('');
    mLink.href = f.url;
  }

  async function pickRandom() {
    if (rolling) return;
    let pool = current.filter((f) => !entries[f.id]);
    if (!pool.length) pool = DATA.filter((f) => !entries[f.id]);
    if (!pool.length) {
      showToast('Все произведения уже разобраны по личным спискам.');
      return;
    }
    let f = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1) {
      let guard = 0;
      while (f.id === lastPick && guard++ < 12) f = pool[Math.floor(Math.random() * pool.length)];
    }
    lastPick = f.id;
    rolling = true;
    let reduceMotion = false;
    try {
      reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {}
    if (!reduceMotion && rollOverlay) {
      rollOverlay.hidden = false;
      requestAnimationFrame(() => rollOverlay.classList.add('is-on'));
      await new Promise((resolve) => setTimeout(resolve, 980));
      rollOverlay.classList.remove('is-on');
      await new Promise((resolve) => setTimeout(resolve, 160));
      rollOverlay.hidden = true;
    }
    fillModal(f, true);
    openDialog(modal);
    rolling = false;
  }

  async function moveToTrash() {
    if (!detailId) return;
    const id = detailId;
    const status = statusOf(id);
    if (status === 'trash') {
      const ok = await askConfirm('Вернуть в коллекцию?', 'Произведение снова появится в общей коллекции.', 'Вернуть');
      if (!ok) return;
      delete entries[id];
      deleted[id] = new Date().toISOString();
      showToast('Возвращено в коллекцию');
    } else {
      const ok = await confirmMove(id, 'trash');
      if (!ok) return;
      entries[id] = { status: 'trash', updatedAt: new Date().toISOString() };
      delete deleted[id];
      showToast('Убрано в корзину');
    }
    saveLocal();
    closeDialog(modal);
    detailId = null;
    apply();

  }

  function initRain() {
    if (!rain) return;
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    } catch {}
    const posterPool = DATA.filter((f) => f.posterFile);
    const ratingPool = DATA.filter((f) => f.rating != null);
    if (!posterPool.length && !ratingPool.length) return;
    const count = window.innerWidth < 700 ? 14 : 26;
    for (let i = 0; i < count; i++) {
      const isRating = ratingPool.length > 0 && (posterPool.length === 0 || Math.random() < 0.45);
      const pool = isRating ? ratingPool : posterPool;
      if (!pool.length) continue;
      const f = pool[Math.floor(Math.random() * pool.length)];
      const el = document.createElement('div');
      el.className = 'rain-item' + (isRating ? ' is-rating' : '');
      el.style.left = (4 + Math.random() * 92) + '%';
      el.style.animationDuration = (12 + Math.random() * 14).toFixed(2) + 's';
      el.style.animationDelay = (-Math.random() * 20).toFixed(2) + 's';
      el.style.setProperty('--rot', (Math.random() * 10 - 5).toFixed(1) + 'deg');
      el.innerHTML = isRating
        ? '<span class="rain-number">' + fmtRating(f.rating) + '</span>'
        : '<img src="' + esc(f.posterFile) + '" alt="" loading="lazy" decoding="async">';
      rain.appendChild(el);
    }
  }

  document.querySelectorAll('.filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.filter;
      document.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    });
  });

  if (quickLinksEl) {
    quickLinksEl.querySelectorAll('[data-link-slot]').forEach((button) => {
      bindLinkButton(button, Number(button.dataset.linkSlot));
    });
    renderQuickLinks();
  }
  mCopy.addEventListener('click', copyTitle);
  linkSave.addEventListener('click', saveQuickLink);
  linkDelete.addEventListener('click', deleteQuickLink);
  linkCancel.addEventListener('click', closeLinkModal);
  linkColor.addEventListener('input', () => syncLinkSwatches(linkColor.value));
  linkSwatches.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-color]');
    if (!button) return;
    linkColor.value = button.dataset.color;
    syncLinkSwatches(linkColor.value);
  });
  linkUrl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') { event.preventDefault(); saveQuickLink(); }
  });
  linkName.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') { event.preventDefault(); linkUrl.focus(); }
  });

  let searchTimer = 0;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.q = searchInput.value; apply(); }, 90);
  });

  sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; apply(); });

  resetBtn.addEventListener('click', () => {
    state.filter = 'all'; state.q = ''; state.sort = 'year';
    searchInput.value = ''; sortSelect.value = 'year';
    document.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === 'all')));
    apply();
    searchInput.focus();
  });

  if (strip) strip.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-id]');
    if (!link) return;
    e.preventDefault();
    const f = DATA.find((x) => x.id === link.dataset.id);
    if (!f) return;
    fillModal(f, false);
    openDialog(modal);
  });

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    const f = DATA.find((x) => x.id === card.dataset.id);
    if (!f) return;
    fillModal(f, false);
    openDialog(modal);
  });

  grid.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.card');
    if (!card) return;
    e.preventDefault();
    const f = DATA.find((x) => x.id === card.dataset.id);
    if (!f) return;
    fillModal(f, false);
    openDialog(modal);
  });

  mWatch.addEventListener('click', () => {
    if (!detailId) return;
    const id = detailId;
    closeDialog(modal);
    detailId = null;
    openRating(id);
  });

  mWaitBtn.addEventListener('click', () => {
    if (!detailId) return;
    const id = detailId;
    closeDialog(modal);
    detailId = null;
    openWaitlist(id);
  });

  mGoodBtn.addEventListener('click', () => {
    if (!detailId) return;
    const id = detailId;
    closeDialog(modal);
    detailId = null;
    openGood(id);
  });

  mTrashBtn.addEventListener('click', () => {
    if (!detailId) return;
    moveToTrash();
  });

  mRemoveBtn.addEventListener('click', async () => {
    if (!detailId) return;
    const id = detailId;
    const entry = entries[id];
    if (!entry || entry.status === 'trash') return;
    const ok = await confirmRemove(id);
    if (!ok) return;
    delete entries[id];
    deleted[id] = new Date().toISOString();
    saveLocal();
    closeDialog(modal);
    detailId = null;
    apply();
    showToast('Возвращено в общую коллекцию');

  });

  wScale.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-v]');
    if (!btn) return;
    selectedRating = Number(btn.dataset.v);
    wScale.querySelectorAll('button').forEach((b) => {
      const on = Number(b.dataset.v) === selectedRating;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    wSave.disabled = false;
  });

  wSave.addEventListener('click', async () => {
    if (!ratingTarget || !selectedRating) return;
    const id = ratingTarget.id;
    if (!(await confirmMove(id, 'watched'))) return;
    entries[id] = { status: 'watched', rating: selectedRating, updatedAt: new Date().toISOString() };
    delete deleted[id];
    saveLocal();
    closeDialog(watchModal);
    ratingTarget = null;
    apply();
    showToast('Оценка сохранена');

  });

  wRemove.addEventListener('click', async () => {
    if (!ratingTarget) return;
    const id = ratingTarget.id;
    if (!(await confirmRemove(id))) return;
    delete entries[id];
    deleted[id] = new Date().toISOString();
    saveLocal();
    closeDialog(watchModal);
    ratingTarget = null;
    apply();
    showToast('Убрано из просмотренных');

  });

  wCancel.addEventListener('click', () => { ratingTarget = null; closeDialog(watchModal); });

  waitSave.addEventListener('click', async () => {
    if (!detailId) return;
    const id = detailId;
    if (!(await confirmMove(id, 'waitlist'))) return;
    entries[id] = { status: 'waitlist', note: waitNote.value.trim(), updatedAt: new Date().toISOString() };
    delete deleted[id];
    saveLocal();
    closeDialog(waitModal);
    detailId = null;
    apply();
    showToast('Добавлено в лист ожидания');

  });

  waitRemove.addEventListener('click', async () => {
    if (!detailId) return;
    const id = detailId;
    if (!(await confirmRemove(id))) return;
    delete entries[id];
    deleted[id] = new Date().toISOString();
    saveLocal();
    closeDialog(waitModal);
    detailId = null;
    apply();
    showToast('Убрано из листа ожидания');

  });

  waitCancel.addEventListener('click', () => { detailId = null; closeDialog(waitModal); });

  goodScores.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-key][data-v]');
    if (!btn) return;
    const key = btn.dataset.key;
    const value = Number(btn.dataset.v);
    goodValues[key] = value;
    goodScores.querySelectorAll('button[data-key="' + key + '"]').forEach((b) => {
      const on = Number(b.dataset.v) === value;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    updateGoodAvg();
  });

  goodSave.addEventListener('click', async () => {
    if (!goodTarget) return;
    const scores = {};
    for (const [key] of GOOD_CRITERIA) {
      const value = Number(goodValues[key]);
      if (!Number.isFinite(value) || value < 1 || value > 10) return;
      scores[key] = value;
    }
    const id = goodTarget.id;
    if (!(await confirmMove(id, 'good'))) return;
    entries[id] = {
      status: 'good',
      scores,
      note: goodNote.value.trim(),
      updatedAt: new Date().toISOString(),
    };
    delete deleted[id];
    saveLocal();
    closeDialog(goodModal);
    goodTarget = null;
    apply();
    showToast('Добавлено в реальную годноту');

  });

  goodRemove.addEventListener('click', async () => {
    if (!goodTarget) return;
    const id = goodTarget.id;
    if (!(await confirmRemove(id))) return;
    delete entries[id];
    deleted[id] = new Date().toISOString();
    saveLocal();
    closeDialog(goodModal);
    goodTarget = null;
    apply();
    showToast('Убрано из реальной годноты');

  });

  goodCancel.addEventListener('click', () => { goodTarget = null; closeDialog(goodModal); });

  closeBtn.addEventListener('click', () => closeDialog(modal));
  modal.querySelector('[data-close]').addEventListener('click', () => { detailId = null; closeDialog(modal); });
  [linkModal, watchModal, waitModal, goodModal, confirmModal].forEach((el) => {
    el.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (el === linkModal) closeLinkModal();
        else if (el === watchModal) { ratingTarget = null; closeDialog(watchModal); }
        else if (el === waitModal) { detailId = null; closeDialog(waitModal); }
        else if (el === goodModal) { goodTarget = null; closeDialog(goodModal); }
        else if (el === confirmModal) resolveConfirm(false);
      });
    });
  });

  confirmOk.addEventListener('click', () => resolveConfirm(true));
  confirmCancel.addEventListener('click', () => resolveConfirm(false));

  randomBtn.addEventListener('click', pickRandom);
  randomBtn2.addEventListener('click', pickRandom);
  rerollBtn.addEventListener('click', pickRandom);

  const closeTopDialog = () => {
    if (!confirmModal.hidden) { resolveConfirm(false); return true; }
    if (!linkModal.hidden) { closeLinkModal(); return true; }
    if (!watchModal.hidden) { ratingTarget = null; closeDialog(watchModal); return true; }
    if (!waitModal.hidden) { detailId = null; closeDialog(waitModal); return true; }
    if (!goodModal.hidden) { goodTarget = null; closeDialog(goodModal); return true; }
    if (!modal.hidden) { detailId = null; closeDialog(modal); return true; }
    return false;
  };

  // Android back closes an open sheet first instead of leaving the app.
  const nativeApp = window.Capacitor?.Plugins?.App;
  if (nativeApp?.addListener) {
    nativeApp.addListener('backButton', () => {
      if (closeTopDialog()) return;
      nativeApp.minimizeApp();
    });
    nativeApp.addListener('appUrlOpen', (event) => handleDeepLink(event?.url));
    if (nativeApp.getLaunchUrl) {
      nativeApp.getLaunchUrl().then((event) => {
        if (event?.url) handleDeepLink(event.url);
      }).catch(() => {});
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!confirmModal.hidden) { resolveConfirm(false); return; }
    if (!linkModal.hidden) { closeLinkModal(); return; }
    if (!watchModal.hidden) { ratingTarget = null; closeDialog(watchModal); return; }
    if (!waitModal.hidden) { detailId = null; closeDialog(waitModal); return; }
    if (!goodModal.hidden) { goodTarget = null; closeDialog(goodModal); return; }
    if (!modal.hidden) { detailId = null; closeDialog(modal); }
  });

  apply();
  initRain();
  pushWidgetData();
})();
