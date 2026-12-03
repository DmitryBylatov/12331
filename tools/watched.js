const DATA = __DATA__;

(function () {
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  const countLabel = document.getElementById('countLabel');
  const watchedCountEl = document.getElementById('watchedCount');
  const waitlistCountEl = document.getElementById('waitlistCount');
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
  const mTrashBtn = document.getElementById('mTrashBtn');
  const mWaitView = document.getElementById('mWaitView');
  const mWaitViewText = document.getElementById('mWaitViewText');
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
  const waitModal = document.getElementById('waitModal');
  const waitTitle = document.getElementById('waitTitle');
  const waitOrig = document.getElementById('waitOrig');
  const waitNote = document.getElementById('waitNote');
  const waitHint = document.getElementById('waitHint');
  const waitSave = document.getElementById('waitSave');
  const waitRemove = document.getElementById('waitRemove');
  const waitCancel = document.getElementById('waitCancel');
  const syncModal = document.getElementById('syncModal');
  const syncToken = document.getElementById('syncToken');
  const syncStatus = document.getElementById('syncStatus');
  const syncSave = document.getElementById('syncSave');
  const syncClear = document.getElementById('syncClear');
  const syncCancel = document.getElementById('syncCancel');
  const syncOpen = document.getElementById('syncOpen');
  const syncState = document.getElementById('syncState');
  const rain = document.getElementById('rain');
  const toast = document.getElementById('toast');
  const total = DATA.length;
  const state = { filter: 'all', q: '', sort: 'year' };
  let current = DATA.slice();
  let lastPick = null;
  let lastFocus = null;
  let detailId = null;

  const ACCESS_CODE = '1212';
  const LS_STATE = 'polka:watched';
  const LS_TOKEN = 'polka:gh-token';
  const SS_UNLOCK = 'polka:unlocked';
  const REPO = 'DmitryBylatov/movies';
  const BRANCH = 'main';
  const WATCHED_PATH = 'data/watched.json';
  const RAW_URL = 'https://raw.githubusercontent.com/' + REPO + '/refs/heads/' + BRANCH + '/' + WATCHED_PATH;
  const API_CONTENTS = 'https://api.github.com/repos/' + REPO + '/contents/' + WATCHED_PATH;
  const API_REPO = 'https://api.github.com/repos/' + REPO;
  const STATUSES = ['watched', 'waitlist', 'trash'];
  const initial = loadState();
  let entries = initial.entries;
  let deleted = initial.deleted;
  let authResolve = null;
  let ratingTarget = null;
  let selectedRating = 0;
  let syncPrompted = false;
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
      if (obj.trash && typeof obj.trash === 'object') {
        for (const [id, raw] of Object.entries(obj.trash)) {
          const e = normalizeEntry(id, { ...raw, status: 'trash' });
          if (e) out[id] = e;
        }
      }
      if (!obj.items && !obj.waitlist && !obj.trash && !obj.entries && !obj.deleted) {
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
  function saveLocal() {
    writeStore('local', LS_STATE, JSON.stringify({ entries, deleted }));
  }
  function getToken() { return readStore('local', LS_TOKEN) || ''; }
  function isUnlocked() { return readStore('session', SS_UNLOCK) === '1'; }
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
    if (state.filter === 'watched') {
      ratingOpt.textContent = 'По моей оценке';
      addedOpt.textContent = 'Сначала оценённые';
    } else if (state.filter === 'waitlist' || state.filter === 'trash') {
      ratingOpt.textContent = 'По оценке КП';
      addedOpt.textContent = 'Сначала добавленные';
    } else {
      ratingOpt.textContent = 'По оценке';
      addedOpt.textContent = 'Как в подборке';
    }
  }

  function apply() {
    const q = state.q.trim().toLowerCase();
    const personal = isPersonal(state.filter);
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
        const av = state.filter === 'watched' ? (entries[a.id]?.rating || 0) : (a.rating == null ? -1 : a.rating);
        const bv = state.filter === 'watched' ? (entries[b.id]?.rating || 0) : (b.rating == null ? -1 : b.rating);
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
      else if (state.filter === 'trash' && countStatus('trash') === 0) text = 'Корзина пуста.';
      empty.querySelector('p').textContent = text;
      resetBtn.textContent = personal ? 'Показать всю коллекцию' : 'Сбросить фильтры';
    }

    let label;
    if (state.filter === 'watched') label = 'Просмотрено ' + current.length;
    else if (state.filter === 'waitlist') label = 'В листе ожидания ' + current.length;
    else if (state.filter === 'trash') label = 'В корзине ' + current.length;
    else if (q || state.filter !== 'all') label = 'Показано ' + current.length + ' из ' + total;
    else label = current.length + ' ' + plural(current.length, ['название', 'названия', 'названий']);
    if (personal && q) label += ' из ' + countStatus(state.filter);
    countLabel.textContent = label;

    watchedCountEl.textContent = String(countStatus('watched'));
    waitlistCountEl.textContent = String(countStatus('waitlist'));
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

  function detailActions(f) {
    const status = statusOf(f.id);
    mWatch.textContent = status === 'watched' ? 'Изменить оценку' : 'Просмотрено';
    mWaitBtn.textContent = status === 'waitlist' ? 'Изменить заметку' : 'В лист ожидания';
    mTrashBtn.textContent = status === 'trash' ? 'Вернуть в коллекцию' : 'В корзину';
    if (status === 'waitlist') {
      mWaitView.hidden = false;
      mWaitViewText.textContent = entries[f.id].note || 'Без заметки.';
    } else {
      mWaitView.hidden = true;
      mWaitViewText.textContent = '';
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

  function remoteBody() {
    return JSON.stringify({ updatedAt: new Date().toISOString(), entries, deleted }, null, 1);
  }

  async function pushRemote() {
    const token = getToken();
    if (!token) return false;
    let content = toBase64(remoteBody());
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
          message: 'Update collection lists',
          content,
          sha,
          branch: BRANCH,
        }),
      });
      if (put.ok) return true;
      if (put.status === 409 || put.status === 422) {
        await loadRemote(true);
        content = toBase64(remoteBody());
        continue;
      }
      throw new Error('GitHub write ' + put.status);
    }
    return false;
  }

  function mergeRemoteEntry(id, raw) {
    const e = normalizeEntry(id, raw);
    if (!e) return false;
    const old = entries[id];
    if (!old || (e.updatedAt || '') > (old.updatedAt || '')) {
      entries[id] = e;
      delete deleted[id];
      return true;
    }
    return false;
  }

  async function loadRemote(silent) {
    try {
      const res = await fetch(RAW_URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return false;
      const j = await res.json();
      let changed = false;
      const gone = j && j.deleted && typeof j.deleted === 'object' ? j.deleted : {};
      for (const [id, ts] of Object.entries(gone)) {
        const stamp = String(ts || '');
        if (!stamp) continue;
        if (!entries[id] || (entries[id].updatedAt || '') <= stamp) {
          if (entries[id]) { delete entries[id]; changed = true; }
          if (!deleted[id] || stamp > deleted[id]) { deleted[id] = stamp; changed = true; }
        }
      }
      if (j && j.entries && typeof j.entries === 'object') {
        for (const [id, raw] of Object.entries(j.entries)) {
          if (mergeRemoteEntry(id, raw)) changed = true;
        }
      } else if (j) {
        if (j.items) for (const [id, raw] of Object.entries(j.items)) {
          if (mergeRemoteEntry(id, { ...raw, status: 'watched' })) changed = true;
        }
        if (j.waitlist) for (const [id, raw] of Object.entries(j.waitlist)) {
          if (mergeRemoteEntry(id, { ...raw, status: 'waitlist' })) changed = true;
        }
        if (j.trash) for (const [id, raw] of Object.entries(j.trash)) {
          if (mergeRemoteEntry(id, { ...raw, status: 'trash' })) changed = true;
        }
      }
      if (changed) {
        saveLocal();
        apply();
      }
      return true;
    } catch (e) {
      if (!silent) console.warn('Collection sync read failed', e);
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
      const label = e.status === 'watched' ? 'Моя ' + e.rating : e.status === 'waitlist' ? 'В листе ожидания' : 'В корзине';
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

  function pickRandom() {
    const pool = current;
    if (!pool.length) {
      showToast(state.filter === 'watched' ? 'Пока ничего не просмотрено.' : state.filter === 'waitlist' ? 'Лист ожидания пуст.' : state.filter === 'trash' ? 'Корзина пуста.' : 'Нет произведений для выбора.');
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

  function moveToTrash() {
    if (!detailId) return;
    const id = detailId;
    const status = statusOf(id);
    if (status === 'trash') {
      delete entries[id];
      deleted[id] = new Date().toISOString();
      showToast('Возвращено в коллекцию');
    } else {
      entries[id] = { status: 'trash', updatedAt: new Date().toISOString() };
      delete deleted[id];
      showToast('Убрано в корзину');
    }
    saveLocal();
    closeDialog(modal);
    detailId = null;
    apply();
    syncWatched();
  }

  function initRain() {
    if (!rain) return;
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    } catch {}
    const pool = DATA.filter((f) => f.posterFile);
    if (!pool.length) return;
    const count = window.innerWidth < 700 ? 12 : 24;
    for (let i = 0; i < count; i++) {
      const f = pool[Math.floor(Math.random() * pool.length)];
      const el = document.createElement('div');
      el.className = 'rain-item';
      el.style.left = (4 + Math.random() * 92) + '%';
      el.style.animationDuration = (12 + Math.random() * 12).toFixed(2) + 's';
      el.style.animationDelay = (-Math.random() * 18).toFixed(2) + 's';
      el.style.setProperty('--rot', (Math.random() * 10 - 5).toFixed(1) + 'deg');
      el.innerHTML = '<img src="' + esc(f.posterFile) + '" alt="" loading="lazy" decoding="async">' +
        (f.rating != null ? '<span class="rain-rate">' + fmtRating(f.rating) + '</span>' : '');
      rain.appendChild(el);
    }
  }

  document.querySelectorAll('.filter').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const next = btn.dataset.filter;
      if (isPersonal(next)) {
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

  mWatch.addEventListener('click', async () => {
    if (!detailId) return;
    const ok = await ensureUnlocked();
    if (!ok) return;
    const id = detailId;
    closeDialog(modal);
    detailId = null;
    openRating(id);
  });

  mWaitBtn.addEventListener('click', async () => {
    if (!detailId) return;
    const ok = await ensureUnlocked();
    if (!ok) return;
    const id = detailId;
    closeDialog(modal);
    detailId = null;
    openWaitlist(id);
  });

  mTrashBtn.addEventListener('click', async () => {
    if (!detailId) return;
    const ok = await ensureUnlocked();
    if (!ok) return;
    moveToTrash();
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
    entries[id] = { status: 'watched', rating: selectedRating, updatedAt: new Date().toISOString() };
    delete deleted[id];
    saveLocal();
    closeDialog(watchModal);
    ratingTarget = null;
    apply();
    showToast('Оценка сохранена');
    await syncWatched();
  });

  wRemove.addEventListener('click', async () => {
    if (!ratingTarget) return;
    const id = ratingTarget.id;
    delete entries[id];
    deleted[id] = new Date().toISOString();
    saveLocal();
    closeDialog(watchModal);
    ratingTarget = null;
    apply();
    showToast('Убрано из просмотренных');
    await syncWatched();
  });

  wCancel.addEventListener('click', () => { ratingTarget = null; closeDialog(watchModal); });

  waitSave.addEventListener('click', async () => {
    if (!detailId) return;
    const id = detailId;
    entries[id] = { status: 'waitlist', note: waitNote.value.trim(), updatedAt: new Date().toISOString() };
    delete deleted[id];
    saveLocal();
    closeDialog(waitModal);
    detailId = null;
    apply();
    showToast('Добавлено в лист ожидания');
    await syncWatched();
  });

  waitRemove.addEventListener('click', async () => {
    if (!detailId) return;
    const id = detailId;
    delete entries[id];
    deleted[id] = new Date().toISOString();
    saveLocal();
    closeDialog(waitModal);
    detailId = null;
    apply();
    showToast('Убрано из листа ожидания');
    await syncWatched();
  });

  waitCancel.addEventListener('click', () => { detailId = null; closeDialog(waitModal); });

  closeBtn.addEventListener('click', () => closeDialog(modal));
  modal.querySelector('[data-close]').addEventListener('click', () => { detailId = null; closeDialog(modal); });
  [authModal, watchModal, waitModal, syncModal].forEach((el) => {
    el.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (el === authModal) resolveAuth(false);
        else if (el === watchModal) { ratingTarget = null; closeDialog(watchModal); }
        else if (el === waitModal) { detailId = null; closeDialog(waitModal); }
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
    if (!waitModal.hidden) { detailId = null; closeDialog(waitModal); return; }
    if (!syncModal.hidden) { closeDialog(syncModal); return; }
    if (!modal.hidden) { detailId = null; closeDialog(modal); }
  });

  updateSyncState();
  apply();
  initRain();
  loadRemote(true);
})();
