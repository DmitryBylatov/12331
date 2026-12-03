const DATA = __DATA__;

(function () {
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  const countLabel = document.getElementById('countLabel');
  const watchedCountEl = document.getElementById('watchedCount');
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
  const authModal = document.getElementById('authModal');
  const authInput = document.getElementById('authInput');
  const authError = document.getElementById('authError');
  const authOk = document.getElementById('authOk');
  const authCancel = document.getElementById('authCancel');
  const watchModal = document.getElementById('watchModal');
  const wTitle = document.getElementById('wTitle');
  const wOrig = document.getElementById('wOrig');
  const wKp = document.getElementById('wKp');
  const wScale = document.getElementById('wScale');
  const wHint = document.getElementById('wHint');
  const wSave = document.getElementById('wSave');
  const wRemove = document.getElementById('wRemove');
  const wCancel = document.getElementById('wCancel');
  const syncModal = document.getElementById('syncModal');
  const syncToken = document.getElementById('syncToken');
  const syncStatus = document.getElementById('syncStatus');
  const syncSave = document.getElementById('syncSave');
  const syncClear = document.getElementById('syncClear');
  const syncCancel = document.getElementById('syncCancel');
  const syncOpen = document.getElementById('syncOpen');
  const syncState = document.getElementById('syncState');
  const toast = document.getElementById('toast');
  const total = DATA.length;
  const state = { filter: 'all', q: '', sort: 'year' };
  let current = DATA.slice();
  let lastPick = null;
  let lastFocus = null;

  const ACCESS_CODE = '1212';
  const LS_WATCH = 'polka:watched';
  const LS_TOKEN = 'polka:gh-token';
  const SS_UNLOCK = 'polka:unlocked';
  const REPO = 'DmitryBylatov/movies';
  const BRANCH = 'main';
  const WATCHED_PATH = 'data/watched.json';
  const RAW_URL = 'https://raw.githubusercontent.com/' + REPO + '/refs/heads/' + BRANCH + '/' + WATCHED_PATH;
  const API_CONTENTS = 'https://api.github.com/repos/' + REPO + '/contents/' + WATCHED_PATH;
  const API_REPO = 'https://api.github.com/repos/' + REPO;
  const initialWatched = loadWatchedState();
  let watched = initialWatched.items;
  let deleted = initialWatched.deleted;
  let authResolve = null;
  let ratingTarget = null;
  let selectedRating = 0;
  let syncPrompted = false;
  let toastTimer = 0;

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
  function removeStore(kind, key) {
    const store = getStore(kind);
    if (!store) return;
    try { store.removeItem(key); } catch {}
  }
  function safeParse(raw, fallback) {
    try { const v = JSON.parse(raw); return v && typeof v === 'object' ? v : fallback; } catch { return fallback; }
  }
  function loadWatchedState() {
    const obj = safeParse(readStore('local', LS_WATCH), {});
    const items = {}, gone = {};
    const source = obj.items && typeof obj.items === 'object' ? obj.items : obj;
    for (const [id, item] of Object.entries(source)) {
      if (item && typeof item.rating === 'number' && item.rating >= 1 && item.rating <= 10) {
        items[id] = item;
      }
    }
    if (obj.deleted && typeof obj.deleted === 'object') {
      for (const [id, ts] of Object.entries(obj.deleted)) gone[id] = String(ts);
    }
    return { items, deleted: gone };
  }
  function saveWatchedLocal() {
    writeStore('local', LS_WATCH, JSON.stringify({ items: watched, deleted }));
  }
  function watchedSize() { return Object.keys(watched).length; }
  function getToken() { return readStore('local', LS_TOKEN) || ''; }
  function isUnlocked() { return readStore('session', SS_UNLOCK) === '1'; }
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3400);
  }

  function posterMarkup(f, cls) {
    if (f.posterFile) {
      return '<div class="' + (cls || 'poster') + '">' +
        '<img src="' + esc(f.posterFile) + '" alt="Постер «' + esc(f.title) + '»" loading="lazy" decoding="async" onerror="this.closest(\'.poster\').classList.add(\'broken\');this.remove()">' +
        '<span class="kind">' + kindLabel(f) + '</span>' +
        myRateMarkup(f) +
        ratingMarkup(f) +
      '</div>';
    }
    return '<div class="' + (cls || 'poster') + ' fallback">' +
      '<span class="ph"><small>без постера</small><strong>' + esc(f.title) + '</strong></span>' +
      '<span class="kind">' + kindLabel(f) + '</span>' +
      myRateMarkup(f) +
      ratingMarkup(f) +
    '</div>';
  }

  function ratingMarkup(f) {
    const r = fmtRating(f.rating);
    return r
      ? '<span class="rate"><i>КП</i>' + r + '</span>'
      : '<span class="rate none">КП —</span>';
  }

  function myRateMarkup(f) {
    const w = watched[f.id];
    return w ? '<span class="my-rate"><i>МОЯ</i>' + w.rating + '</span>' : '';
  }

  function cardMarkup(f) {
    const r = fmtRating(f.rating);
    const year = esc(f.year);
    const country = esc(f.country[0] || '');
    const genres = esc(f.genres.slice(0, 3).join(' · '));
    const orig = f.original && f.original.toLowerCase() !== f.title.toLowerCase() ? '<p class="orig">' + esc(f.original) + '</p>' : '';
    const w = watched[f.id];
    const foot = '<div class="card-foot">' +
      '<button class="watch-btn' + (w ? ' is-watched' : '') + '" type="button" data-id="' + esc(f.id) + '">' +
        '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M1.5 6.4l3.1 3.1 5.9-6.8" stroke="currentColor" stroke-width="1.4"/></svg>' +
        (w ? 'Изменить оценку' : 'Просмотрено') +
      '</button>' +
      (w ? '<span class="my-score">Моя <b>' + w.rating + '</b></span>' : '') +
    '</div>';
    return '<article class="card" data-id="' + esc(f.id) + '">' +
      '<a class="card-link" href="' + esc(f.url) + '" target="_blank" rel="noopener" title="Открыть «' + esc(f.title) + '» на Кинопоиске">' +
        posterMarkup(f) +
        '<div class="card-body">' +
          '<div class="card-meta"><span>' + year + '</span><span class="sep">·</span><span>' + country + '</span>' + (r ? '' : '<span class="sep">·</span><span>без оценки</span>') + '</div>' +
          '<h3>' + esc(f.title) + '</h3>' +
          orig +
          '<p class="genres">' + genres + '</p>' +
          '<p class="desc">' + esc(f.shortDesc || f.desc) + '</p>' +
          '<span class="kp">Кинопоиск <svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" stroke-width="1.1"/></svg></span>' +
        '</div>' +
      '</a>' +
      foot +
    '</article>';
  }

  function updateSortLabels() {
    const ratingOpt = sortSelect.querySelector('option[value="rating"]');
    const addedOpt = sortSelect.querySelector('option[value="added"]');
    if (!ratingOpt || !addedOpt) return;
    ratingOpt.textContent = state.filter === 'watched' ? 'По моей оценке' : 'По оценке';
    addedOpt.textContent = state.filter === 'watched' ? 'Сначала оценённые' : 'Как в подборке';
  }

  function apply() {
    const q = state.q.trim().toLowerCase();
    current = DATA.filter((f) => {
      if (state.filter === 'watched') {
        if (!watched[f.id]) return false;
      } else {
        if (watched[f.id]) return false;
        if (state.filter !== 'all' && category(f) !== state.filter) return false;
      }
      if (q && haystack(f).indexOf(q) === -1) return false;
      return true;
    });

    if (state.sort === 'year') {
      current.sort((a, b) => Number(b.year) - Number(a.year) || (b.rating || 0) - (a.rating || 0));
    } else if (state.sort === 'rating') {
      current.sort((a, b) => {
        const av = state.filter === 'watched' ? (watched[a.id]?.rating || 0) : (a.rating == null ? -1 : a.rating);
        const bv = state.filter === 'watched' ? (watched[b.id]?.rating || 0) : (b.rating == null ? -1 : b.rating);
        return bv - av || Number(b.year) - Number(a.year);
      });
    } else if (state.sort === 'title') {
      current.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    } else if (state.sort === 'added' && state.filter === 'watched') {
      current.sort((a, b) => (watched[b.id]?.updatedAt || '').localeCompare(watched[a.id]?.updatedAt || ''));
    }

    grid.innerHTML = current.map(cardMarkup).join('');
    empty.hidden = current.length !== 0;
    grid.hidden = current.length === 0;

    if (!current.length) {
      empty.querySelector('p').textContent = state.filter === 'watched' && watchedSize() === 0
        ? 'Пока ничего не просмотрено.'
        : 'Ничего не нашлось.';
      resetBtn.textContent = state.filter === 'watched' && watchedSize() === 0
        ? 'Показать всю коллекцию'
        : 'Сбросить фильтры';
    }

    let label;
    if (state.filter === 'watched') {
      label = q ? 'Просмотрено ' + current.length + ' из ' + watchedSize() : 'Просмотрено ' + current.length;
    } else if (q || state.filter !== 'all') {
      label = 'Показано ' + current.length + ' из ' + total;
    } else {
      label = total + ' ' + plural(total, ['название', 'названия', 'названий']);
    }
    countLabel.textContent = label;
    watchedCountEl.textContent = String(watchedSize());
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

  function ensureUnlocked() {
    if (isUnlocked()) return Promise.resolve(true);
    return new Promise((resolve) => {
      authResolve = resolve;
      authInput.value = '';
      authError.hidden = true;
      openDialog(authModal);
      setTimeout(() => authInput.focus(), 60);
    });
  }

  function resolveAuth(ok) {
    const resolve = authResolve;
    authResolve = null;
    closeDialog(authModal);
    if (resolve) resolve(ok);
  }

  function submitAuth() {
    if (authInput.value.trim() === ACCESS_CODE) {
      writeStore('session', SS_UNLOCK, '1');
      resolveAuth(true);
      return;
    }
    authError.hidden = false;
    authInput.value = '';
    authInput.focus();
  }

  function openRating(id) {
    const f = DATA.find((x) => x.id === id);
    if (!f) return;
    ratingTarget = f;
    const w = watched[f.id];
    selectedRating = w ? w.rating : 0;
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
    wRemove.hidden = !w;
    wHint.textContent = w
      ? 'Твоя оценка: ' + w.rating + '. Можно изменить.'
      : 'Поставь оценку от 1 до 10 — она сохранится только у тебя.';
    openDialog(watchModal);
    setTimeout(() => {
      const el = wScale.querySelector('.is-on') || wScale.querySelector('button');
      if (el) el.focus();
    }, 60);
  }

  async function syncWatched() {
    const token = getToken();
    if (!token) {
      showToast('Сохранено на этом устройстве. Для синхронизации добавь токен в настройках.');
      if (!syncPrompted) {
        syncPrompted = true;
        setTimeout(() => { if (syncModal.hidden) openSync(); }, 900);
      }
      updateSyncState();
      return;
    }
    try {
      const ok = await pushRemote();
      showToast(ok ? 'Сохранено и синхронизировано с GitHub' : 'Сохранено локально. GitHub не принял изменения.');
    } catch (e) {
      showToast('Сохранено локально. Ошибка синхронизации.');
    }
    updateSyncState();
  }

  function ghHeaders(token) {
    return {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
  }

  function toBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  }

  async function pushRemote() {
    const token = getToken();
    if (!token) return false;
    let content = toBase64(JSON.stringify({ updatedAt: new Date().toISOString(), items: watched, deleted }, null, 1));
    for (let attempt = 0; attempt < 2; attempt++) {
      let sha = null;
      const info = await fetch(API_CONTENTS + '?ref=' + encodeURIComponent(BRANCH), {
        headers: ghHeaders(token),
        cache: 'no-store',
      });
      if (info.ok) {
        const j = await info.json();
        sha = j.sha;
      } else if (info.status !== 404) {
        throw new Error('GitHub read ' + info.status);
      }
      const put = await fetch(API_CONTENTS, {
        method: 'PUT',
        headers: { ...ghHeaders(token), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Update watched list',
          content,
          sha,
          branch: BRANCH,
        }),
      });
      if (put.ok) return true;
      if (put.status === 409 || put.status === 422) {
        await loadRemote(true);
        content = toBase64(JSON.stringify({ updatedAt: new Date().toISOString(), items: watched, deleted }, null, 1));
        continue;
      }
      throw new Error('GitHub write ' + put.status);
    }
    return false;
  }

  async function loadRemote(silent) {
    try {
      const res = await fetch(RAW_URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return false;
      const j = await res.json();
      const items = j && j.items ? j.items : j;
      const gone = j && j.deleted && typeof j.deleted === 'object' ? j.deleted : {};
      if (!items || typeof items !== 'object') return false;
      let changed = false;
      for (const [id, ts] of Object.entries(gone)) {
        const stamp = String(ts || '');
        if (!stamp) continue;
        if (!watched[id] || (watched[id].updatedAt || '') <= stamp) {
          if (watched[id]) { delete watched[id]; changed = true; }
          if (!deleted[id] || stamp > deleted[id]) { deleted[id] = stamp; changed = true; }
        }
      }
      for (const [id, item] of Object.entries(items)) {
        if (!item || typeof item.rating !== 'number') continue;
        if (deleted[id] && deleted[id] >= (item.updatedAt || '')) continue;
        const old = watched[id];
        if (!old || (item.updatedAt || '') > (old.updatedAt || '')) {
          watched[id] = item;
          delete deleted[id];
          changed = true;
        }
      }
      if (changed) {
        saveWatchedLocal();
        apply();
      }
      return true;
    } catch (e) {
      if (!silent) console.warn('Watched sync read failed', e);
      return false;
    }
  }

  function updateSyncState() {
    const has = !!getToken();
    syncState.textContent = has ? 'GitHub' : 'локально';
    syncState.classList.toggle('is-on', has);
    if (!syncModal.hidden) {
      syncStatus.textContent = has
        ? 'Токен сохранён. Изменения уходят в GitHub.'
        : 'Токен не задан — изменения сохраняются только в этом браузере.';
    }
  }

  function openSync() {
    syncToken.value = '';
    openDialog(syncModal);
    updateSyncState();
    setTimeout(() => syncToken.focus(), 60);
  }

  function fillModal(f, isRandom) {
    mEyebrow.textContent = isRandom ? 'Случайный выбор' : 'Из коллекции';
    mTitle.textContent = f.title;
    mOrig.textContent = f.original && f.original.toLowerCase() !== f.title.toLowerCase() ? f.original : '';
    mOrig.hidden = !mOrig.textContent;
    mNote.textContent = f.note || '';
    mNote.hidden = !f.note;
    mDesc.textContent = f.desc || 'Описание пока не добавлено.';
    mWatch.dataset.id = f.id;
    mWatch.textContent = watched[f.id] ? 'Изменить оценку' : 'Просмотрено';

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
    if (watched[f.id]) meta.push('<span class="sep">·</span><span class="m-rate">Моя ' + watched[f.id].rating + '</span>');
    mMeta.innerHTML = meta.join('');

    const rows = [];
    if (f.director.length) rows.push(['Режиссёр', f.director.join(', ')]);
    if (f.cast.length) rows.push(['В ролях', f.cast.slice(0, 4).join(', ')]);
    if (f.country.length) rows.push(['Страна', f.country.join(', ')]);
    rows.push(['Тип', kindLabel(f)]);
    mCredits.innerHTML = rows.map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('');
    mLink.href = f.url;
  }

  function pickRandom() {
    const pool = current;
    if (!pool.length) {
      showToast(state.filter === 'watched' ? 'Пока ничего не просмотрено.' : 'Нет произведений для выбора.');
      return;
    }
    let f = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1) {
      let guard = 0;
      while (f.id === lastPick && guard++ < 12) f = pool[Math.floor(Math.random() * pool.length)];
    }
    lastPick = f.id;
    fillModal(f, true);
    openDialog(modal);
  }

  document.querySelectorAll('.filter').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const next = btn.dataset.filter;
      if (next === 'watched') {
        const ok = await ensureUnlocked();
        if (!ok) return;
      }
      state.filter = next;
      document.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    });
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

  grid.addEventListener('click', async (e) => {
    const btn = e.target.closest('.watch-btn');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const ok = await ensureUnlocked();
    if (!ok) return;
    openRating(btn.dataset.id);
  });

  mWatch.addEventListener('click', async () => {
    const id = mWatch.dataset.id;
    if (!id) return;
    const ok = await ensureUnlocked();
    if (!ok) return;
    closeDialog(modal);
    openRating(id);
  });

  authOk.addEventListener('click', submitAuth);
  authInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submitAuth(); }
  });
  authCancel.addEventListener('click', () => resolveAuth(false));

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
    delete deleted[id];
    watched[id] = { rating: selectedRating, updatedAt: new Date().toISOString() };
    saveWatchedLocal();
    closeDialog(watchModal);
    ratingTarget = null;
    apply();
    showToast('Оценка сохранена');
    await syncWatched();
  });

  wRemove.addEventListener('click', async () => {
    if (!ratingTarget) return;
    const id = ratingTarget.id;
    deleted[id] = new Date().toISOString();
    delete watched[id];
    saveWatchedLocal();
    closeDialog(watchModal);
    ratingTarget = null;
    apply();
    showToast('Убрано из просмотренных');
    await syncWatched();
  });

  wCancel.addEventListener('click', () => { ratingTarget = null; closeDialog(watchModal); });

  closeBtn.addEventListener('click', () => closeDialog(modal));
  modal.querySelector('[data-close]').addEventListener('click', () => closeDialog(modal));
  [authModal, watchModal, syncModal].forEach((el) => {
    el.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (el === authModal) resolveAuth(false);
        else if (el === watchModal) { ratingTarget = null; closeDialog(watchModal); }
        else closeDialog(syncModal);
      });
    });
  });

  syncOpen.addEventListener('click', (e) => { e.preventDefault(); openSync(); });
  syncCancel.addEventListener('click', () => closeDialog(syncModal));
  syncClear.addEventListener('click', () => {
    removeStore('local', LS_TOKEN);
    syncToken.value = '';
    updateSyncState();
    syncStatus.textContent = 'Токен удалён. Изменения сохраняются локально.';
  });
  syncSave.addEventListener('click', async () => {
    const token = syncToken.value.trim();
    if (!token) { syncStatus.textContent = 'Вставь токен.'; return; }
    syncStatus.textContent = 'Проверяю доступ…';
    try {
      const res = await fetch(API_REPO, { headers: ghHeaders(token), cache: 'no-store' });
      if (!res.ok) {
        syncStatus.textContent = res.status === 401
          ? 'Токен не подошёл.'
          : 'Нет доступа к репозиторию. Проверь права Contents: Read and write.';
        return;
      }
      if (!writeStore('local', LS_TOKEN, token)) {
        syncStatus.textContent = 'Браузер не разрешил сохранить токен.';
        return;
      }
      syncToken.value = '';
      updateSyncState();
      syncStatus.textContent = 'Токен сохранён. Синхронизирую…';
      await loadRemote(true);
      const ok = await pushRemote();
      updateSyncState();
      syncStatus.textContent = ok
        ? 'Готово: токен сохранён, данные синхронизированы.'
        : 'Токен сохранён, но записать данные не удалось.';
    } catch (e) {
      syncStatus.textContent = 'Ошибка сети. Попробуй ещё раз.';
    }
  });

  randomBtn.addEventListener('click', pickRandom);
  randomBtn2.addEventListener('click', pickRandom);
  rerollBtn.addEventListener('click', pickRandom);

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!authModal.hidden) { resolveAuth(false); return; }
    if (!watchModal.hidden) { ratingTarget = null; closeDialog(watchModal); return; }
    if (!syncModal.hidden) { closeDialog(syncModal); return; }
    if (!modal.hidden) closeDialog(modal);
  });

  watchedCountEl.textContent = String(watchedSize());
  updateSyncState();
  apply();
  loadRemote(true);
})();
